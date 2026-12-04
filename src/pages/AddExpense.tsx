import { useState } from 'react'
import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import AlertMessage from '../AlertMessage'
import { MESSAGES } from '../messages'
import { useDocumentTitle } from '../useDocumentTitle'
import { generateId } from '../id'
import { readExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

export default function AddExpense() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useDocumentTitle('Add Expense — CalcApp')

  function handleAdd(draft: ExpenseDraft) {
    // Read before writing: never overwrite data we could not read (DEC-004, DEC-009).
    const read = readExpenses()
    if (!read.ok) {
      setError(MESSAGES.readFailed)
      return
    }

    // The id is created here, in the submit handler, not during render: StrictMode
    // renders twice in development, and only the handler runs once per submit.
    // generateId() never throws, even without a secure context (RVW-044).
    const expense = { ...draft, id: generateId() }

    try {
      saveExpenses([...read.expenses, expense])
    } catch {
      // Keep the form and its values on screen; do not navigate away as if saved.
      setError(MESSAGES.saveFailed)
      return
    }

    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      {error !== null && <AlertMessage>{error}</AlertMessage>}
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
