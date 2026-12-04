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

// Proleptic Gregorian leap rule, computed arithmetically. Deliberately not `new Date(year,
// month, 0)`: that remaps years 0-99 to 1900-1999, so `daysInMonth(0, 2)` would wrongly
// answer for 1900 (RVW-040). A pure function has no such hidden behaviour.
function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

// The number of real days in a given month (1-12), leap years included.
export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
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

// Accepts any shape — a partial, null or missing draft — and always returns a result,
// never throws. The parameter type now says so, instead of hiding behind a cast (RVW-033).
export function validateExpense(input: Partial<ExpenseInput> | null | undefined): ValidationResult {
  const { amount: rawAmount, category, date: rawDate } = input ?? {}

  const amount = typeof rawAmount === 'string' ? Number(rawAmount) : rawAmount

  if (amount === undefined || !Number.isFinite(amount) || amount <= 0) {
    return { ok: false, field: 'amount', message: 'Amount must be a positive number' }
  }

  if (!isCategory(category)) {
    return { ok: false, field: 'category', message: 'Category is required' }
  }

  const date = typeof rawDate === 'string' ? rawDate.trim() : ''

  if (date === '') {
    return { ok: false, field: 'date', message: 'Date is required' }
  }

  if (!isRealDate(date)) {
    return { ok: false, field: 'date', message: 'Date must be a real date like 2026-11-10' }
  }

  return { ok: true, value: { amount, category, date } }
}
