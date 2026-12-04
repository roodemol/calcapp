import { useState } from 'react'
import { formatAmount, monthTotal } from '../money'
import { readExpenses, saveExpenses } from '../storage'
import type { ReadResult } from '../storage'

// "This month" is the current calendar month in local time, matching the dates
// read from the date input.
function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function Home() {
  const [result, setResult] = useState<ReadResult>(() => readExpenses())
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // A read failure is a *distinct* state: warn, show no total, and never claim
  // "no expenses" (which would look like data loss — UX-001).
  if (!result.ok) {
    return (
      <main className="app">
        <h1>CalcApp</h1>
        <p>Total: —</p>
        <p role="alert">
          Could not read your saved expenses. Your data is still in the browser — please try again.
        </p>
        <button type="button" onClick={() => setResult(readExpenses())}>
          Try again
        </button>
      </main>
    )
  }

  const expenses = result.expenses
  const total = monthTotal(expenses, currentMonth())
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date))

  function handleDelete(id: string | undefined) {
    // A stored row without an id cannot be told apart from another one, so there
    // is nothing safe to delete.
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

    // Read before writing, exactly like the add flow: never write from a stale
    // snapshot, so an expense another tab added since mount is not overwritten (RVW-043).
    const read = readExpenses()
    if (!read.ok) {
      setDeleteError('Could not read your saved expenses — nothing was changed. Please try again.')
      return
    }

    const remaining = read.expenses.filter((expense) => expense.id !== id)
    try {
      saveExpenses(remaining)
    } catch {
      // A failed delete must not crash the page or leave the list out of sync (DEC-008).
      setDeleteError('Could not delete the expense — nothing was changed. Please try again.')
      return
    }

    setDeleteError(null)
    setResult({ ok: true, expenses: remaining })
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      <p>Total: {formatAmount(total)}</p>
      {deleteError !== null && <p role="alert">{deleteError}</p>}
      {expenses.length === 0 ? (
        <p>No expenses yet</p>
      ) : (
        <ul>
          {newestFirst.map((expense) => (
            <li key={expense.id}>
              {formatAmount(expense.amount)} — {expense.category} — {expense.date}{' '}
              <button type="button" onClick={() => handleDelete(expense.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
