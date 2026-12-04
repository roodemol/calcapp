import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses } from '../src/storage'
import { formatAmount } from '../src/money'

// Render the real routes at /add inside StrictMode: the double render in
// development must not save the expense twice.
function renderAddPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

describe('add expense flow', () => {
  it('stores the submitted expense once and returns to the dashboard', () => {
    renderAddPage()

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2026' } })
    fireEvent.change(screen.getByLabelText('Month'), { target: { value: '11' } })
    fireEvent.change(screen.getByLabelText('Day'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()

    const stored = loadExpenses()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toEqual({
      id: expect.any(String),
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
    })
  })

  // TST-026 — REQ-001 AC1: the new expense counts toward that month's total.
  it("TST-026 counts the new expense toward that month's total", () => {
    renderAddPage()

    const now = new Date()
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: String(now.getFullYear()) } })
    fireEvent.change(screen.getByLabelText('Month'), {
      target: { value: String(now.getMonth() + 1) },
    })
    fireEvent.change(screen.getByLabelText('Day'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    // On the dashboard: the expense is listed and counted in this month's total.
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText(`Total: ${formatAmount(42.5)}`)).toBeInTheDocument()
  })
})
