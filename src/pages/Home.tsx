import { useMemo, useState } from 'react'
import AlertMessage from '../AlertMessage'
import { MESSAGES } from '../messages'
import { useDocumentTitle } from '../useDocumentTitle'
import { currentMonth, formatAmount, monthTotal } from '../money'
import { readExpenses, saveExpenses } from '../storage'
import type { ReadResult } from '../storage'

export default function Home() {
  const [result, setResult] = useState<ReadResult>(() => readExpenses())
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useDocumentTitle('CalcApp')

  // Memoised so a re-render (e.g. the delete warning) does not re-sum and re-sort the whole
  // list (RVW-037). `expenses` is derived in its own memo so its identity stays stable.
  const expenses = useMemo(() => (result.ok ? result.expenses : []), [result])
  const total = useMemo(() => monthTotal(expenses, currentMonth()), [expenses])
  const newestFirst = useMemo(
    () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
    [expenses],
  )

  // A read failure is a *distinct* state: warn, show no total, and never claim
  // "no expenses" (which would look like data loss — UX-001).
  if (!result.ok) {
    return (
      <main className="app">
        <h1>CalcApp</h1>
        <p>Total: —</p>
        <AlertMessage>{MESSAGES.readFailed}</AlertMessage>
        <button type="button" onClick={() => setResult(readExpenses())}>
          Try again
        </button>
      </main>
    )
  }

  function handleDelete(id: string | undefined) {
    // A stored row without an id cannot be told apart from another one, so there
    // is nothing safe to delete.
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

    // Read before writing, exactly like the add flow: never write from a stale
    // snapshot, so an expense another tab added since mount is not overwritten (RVW-043).
    const read = readExpenses()
    if (!read.ok) {
      setDeleteError(MESSAGES.readFailed)
      return
    }

    const remaining = read.expenses.filter((expense) => expense.id !== id)
    try {
      saveExpenses(remaining)
    } catch {
      // A failed delete must not crash the page or leave the list out of sync (DEC-008).
      setDeleteError(MESSAGES.deleteFailed)
      return
    }

    setDeleteError(null)
    setResult({ ok: true, expenses: remaining })
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      <p>Total: {formatAmount(total)}</p>
      {deleteError !== null && <AlertMessage>{deleteError}</AlertMessage>}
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
