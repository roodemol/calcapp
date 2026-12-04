import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { routes } from '../src/App'
import Home from '../src/pages/Home'
import { loadExpenses, STORAGE_KEY } from '../src/storage'

// REQ-002 — a storage failure on read, on add-write or on delete-write must never
// lose the user's entry and never crash the screen (DEC-004, DEC-009).

function renderAddPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

function fillForm() {
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
  fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2026' } })
  fireEvent.change(screen.getByLabelText('Month'), { target: { value: '11' } })
  fireEvent.change(screen.getByLabelText('Day'), { target: { value: '10' } })
}

describe('TST-010 a failed save keeps the expense and stays on the form', () => {
  it('shows a message and does not navigate away', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    renderAddPage()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/save|could not/i)
    // still on the form, with the entered values kept (RVW-021: it did not navigate away)
    expect(screen.getByLabelText('Amount')).toHaveValue(42.5)
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'CalcApp' })).not.toBeInTheDocument()
  })
})

describe('TST-011 a failed read shows a distinct error state', () => {
  it('warns, shows no total, no rows, and offers a retry', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    render(<Home />)

    // REQ-002 AC2: a message, a distinct error state, no false "no data" claim,
    // an unknown (not zero) total, an empty list, and a way to recover.
    expect(screen.getByRole('alert')).toHaveTextContent(/read|could not/i)
    expect(screen.queryByText(/no expenses yet/i)).not.toBeInTheDocument()
    expect(screen.getByText('Total: —')).toBeInTheDocument()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  // RVW-023: the "Try again" recovery path — storage comes back, the user retries.
  it('recovers the list when storage comes back and the user retries', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'a', amount: 1.5, category: 'Food', date: '2026-11-10' }]),
    )
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    render(<Home />)
    expect(screen.getByRole('alert')).toBeInTheDocument()

    getItem.mockRestore() // storage recovers
    fireEvent.click(screen.getByRole('button', { name: /try again/i }))

    expect(screen.getByText(/Food/)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('TST-012 the add flow refuses to overwrite unreadable data', () => {
  it('does not write when the read failed', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    renderAddPage()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(setItem).not.toHaveBeenCalled()
  })
})

describe('TST-020 focus moves to the warning on a failed save', () => {
  it('puts focus on the alert so keyboard users notice it', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    renderAddPage()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('alert')).toHaveFocus()
  })
})

describe('TST-025 a failed delete is reported, not crashed', () => {
  it('shows a message, keeps the row listed, and leaves storage untouched', () => {
    const stored = [{ id: 'a', amount: 1.5, category: 'Food', date: '2026-11-10' }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    render(<Home />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    // REQ-002 AC3 / DEC-008: reported, not crashed; the list and storage stay consistent.
    expect(screen.getByRole('alert')).toHaveTextContent(/delete|could not/i)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(loadExpenses()).toEqual(stored)
  })
})

// RVW-043 regression — delete must read before writing (like the add flow), so an
// expense another tab added since this screen mounted is never overwritten.
describe('TST-025 delete reads before writing', () => {
  it('keeps an expense another tab added while this screen was open', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'a', amount: 1.5, category: 'Food', date: '2026-11-10' }]),
    )
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<Home />)

    // A second tab adds an expense after this screen mounted.
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'a', amount: 1.5, category: 'Food', date: '2026-11-10' },
        { id: 'b', amount: 9, category: 'Leisure', date: '2026-11-11' },
      ]),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as { id: string }[]
    expect(stored.map((expense) => expense.id)).toContain('b')
  })
})
