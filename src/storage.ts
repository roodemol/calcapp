import { isCategory } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// What lives in storage: a draft plus the id the add flow gives it. The id is
// optional because saveExpenses also accepts bare drafts (plan T3), and the read
// guard mirrors the write contract rather than inventing a stricter one.
export type Expense = ExpenseDraft & { id?: string }

// The result of reading storage: success with a list, or failure. Unreadable data
// is reported as failure — never as "empty" — so the caller cannot overwrite it.
export type ReadResult = { ok: true; expenses: Expense[] } | { ok: false }

// Mirrors the rules validateExpense applies on the way in. The dashboard spreads,
// sorts and formats whatever comes back, so a row it cannot handle is dropped
// instead of being passed on to crash the render.
function isStoredExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false

  const expense = value as Record<string, unknown>

  return (
    (expense.id === undefined || (typeof expense.id === 'string' && expense.id !== '')) &&
    typeof expense.amount === 'number' &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    isCategory(expense.category) &&
    typeof expense.date === 'string' &&
    expense.date.trim() !== ''
  )
}

// Read the stored expenses without throwing. Unreadable data — a thrown getItem,
// unparseable JSON, or a non-array — is reported as `{ ok: false }` so the add and
// delete flows refuse to overwrite data they could not read (DEC-004, DEC-009).
// A valid array keeps its good rows and drops the malformed ones.
export function readExpenses(): ReadResult {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { ok: false }
  }

  if (raw === null) return { ok: true, expenses: [] }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false }
  }

  if (!Array.isArray(parsed)) return { ok: false }

  return { ok: true, expenses: parsed.filter(isStoredExpense) }
}

// Best-effort read kept for backward compatibility (the existing tests use it). New code
// should prefer readExpenses(), which reports failure instead of returning []. (RVW-039)
export function loadExpenses(): Expense[] {
  const result = readExpenses()
  return result.ok ? result.expenses : []
}

export function saveExpenses(expenses: readonly ExpenseDraft[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
}
