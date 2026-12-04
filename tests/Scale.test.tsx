import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import Home from '../src/pages/Home'
import { routes } from '../src/App'
import { loadExpenses, STORAGE_KEY } from '../src/storage'
import type { Expense } from '../src/storage'

// REQ-101 — the app must stay correct with a large history (customers accumulate
// expenses). These guard against "works with 3 items, breaks with many".
// The clock is frozen at 2026-06-15 (tests/setup.ts), so "this month" is 2026-06.

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function seed(count: number): Expense[] {
  // Dated in the *current* month, so the dashboard's monthly total includes them.
  const date = `${currentMonth()}-10`
  const rows: Expense[] = Array.from({ length: count }, (_, index) => ({
    id: `id-${index}`,
    amount: 1.5,
    category: 'Food',
    date,
  }))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  return rows
}

describe('TST-027 the dashboard handles 1,000 expenses', () => {
  it('lists them all and shows the correct monthly total', () => {
    seed(1000)

    render(<Home />)

    expect(screen.getAllByRole('listitem')).toHaveLength(1000)
    // A literal expectation decoupled from the production helpers (RVW-046): 1000 × 1.5 = 1500.00 €
    expect(screen.getByText('Total: 1500.00 €')).toBeInTheDocument()
  })
})

describe('TST-028 adding an expense when 1,000 already exist', () => {
  it('appends one more (1,001) and updates the dashboard total', () => {
    seed(1000)
    const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
    render(
      <StrictMode>
        <RouterProvider router={router} />
      </StrictMode>,
    )

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Year'), {
      target: { value: String(new Date().getFullYear()) },
    })
    fireEvent.change(screen.getByLabelText('Month'), {
      target: { value: String(new Date().getMonth() + 1) },
    })
    fireEvent.change(screen.getByLabelText('Day'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(loadExpenses()).toHaveLength(1001)
    // RVW-021: the total updated too — 1500.00 + 42.50 = 1542.50 €
    expect(screen.getByText('Total: 1542.50 €')).toBeInTheDocument()
  })
})
