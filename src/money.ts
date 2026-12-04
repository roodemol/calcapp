import type { ExpenseDraft } from './expense'

export function formatAmount(amount: number): string {
  return `${amount.toFixed(2)} €`
}

export function monthTotal(expenses: readonly ExpenseDraft[], month: string): number {
  return expenses
    .filter((expense) => expense.date.slice(0, 7) === month)
    .reduce((total, expense) => total + expense.amount, 0)
}

// The current calendar month in local time, as `YYYY-MM` — the key monthTotal compares
// against. Shared so the dashboard and its tests cannot drift apart (RVW-035).
export function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}
