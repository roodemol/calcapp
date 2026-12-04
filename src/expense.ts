export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Leisure', 'Other'] as const

export type Category = (typeof CATEGORIES)[number]

export type ExpenseDraft = {
  amount: number
  category: Category
  date: string
}

export type ExpenseInput = {
  amount: number | string
  category: string
  date: string
}

export type ExpenseField = 'amount' | 'category' | 'date'

export type ValidationResult =
  | { ok: true; value: ExpenseDraft }
  | { ok: false; field: ExpenseField; message: string }

// Shared with src/storage.ts, so reading back what we stored applies the same
// category rule as accepting it in the form.
export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

// The number of real days in a given month (1-12), leap years included.
// `new Date(year, month, 0)` lands on the last day of the previous (0-indexed)
// month — i.e. the last day of `month`.
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

// Combine the three dropdown values into the stored YYYY-MM-DD format.
export function composeDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// A date is valid only when it matches YYYY-MM-DD AND names a real calendar day
// (so 2026-13-01 and 2026-11-31 are refused, and 2024-02-29 is accepted).
function isRealDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  if (month < 1 || month > 12) return false

  return day >= 1 && day <= daysInMonth(year, month)
}

export function validateExpense(input: ExpenseInput): ValidationResult {
  // Guard against missing input: validation always returns a result, it never throws.
  const source = input ?? ({} as ExpenseInput)

  const amount = typeof source.amount === 'string' ? Number(source.amount) : source.amount

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, field: 'amount', message: 'Amount must be a positive number' }
  }

  if (!isCategory(source.category)) {
    return { ok: false, field: 'category', message: 'Category is required' }
  }

  const date = typeof source.date === 'string' ? source.date.trim() : ''

  if (date === '') {
    return { ok: false, field: 'date', message: 'Date is required' }
  }

  if (!isRealDate(date)) {
    return { ok: false, field: 'date', message: 'Date must be a real date like 2026-11-10' }
  }

  return { ok: true, value: { amount, category: source.category, date } }
}
