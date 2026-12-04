import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { readExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

export default function AddExpense() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const alertRef = useRef<HTMLParagraphElement>(null)

  // Move focus to the warning so keyboard users notice it (TST-020).
  useEffect(() => {
    if (error !== null) alertRef.current?.focus()
  }, [error])

  function handleAdd(draft: ExpenseDraft) {
    // Read before writing: never overwrite data we could not read (DEC-004, DEC-009).
    const read = readExpenses()
    if (!read.ok) {
      setError('Could not read your saved expenses. Nothing was changed — please try again.')
      return
    }

    // The id is created here, in the submit handler, not during render: StrictMode
    // renders twice in development, and only the handler runs once per submit.
    const expense = { ...draft, id: crypto.randomUUID() }

    try {
      saveExpenses([...read.expenses, expense])
    } catch {
      // Keep the form and its values on screen; do not navigate away as if saved.
      setError('Could not save your expense. Nothing was lost — please try again.')
      return
    }

    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      {error !== null && (
        <p role="alert" tabIndex={-1} ref={alertRef}>
          {error}
        </p>
      )}
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
