import { useState } from 'react'
import type { FormEvent } from 'react'
import { CATEGORIES, composeDate, daysInMonth, validateExpense } from './expense'
import type { Category, ExpenseDraft, ExpenseField, ValidationResult } from './expense'

type Props = {
  onAdd: (expense: ExpenseDraft) => void
}

type Invalid = Extract<ValidationResult, { ok: false }>

// Stable id so the failure message can be tied to the offending control (RVW-014).
const ERROR_ID = 'expense-form-error'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

// A short, useful range of years around today, so the dropdown stays manageable.
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 6 }, (_, index) => CURRENT_YEAR - 5 + index)

export default function ExpenseForm({ onAdd }: Props) {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>(CATEGORIES[0])
  const [year, setYear] = useState('')
  const [month, setMonth] = useState('')
  const [day, setDay] = useState('')
  const [error, setError] = useState<Invalid | null>(null)

  // The day list adapts to the chosen month and year (e.g. February 2026 → 1..28).
  const dayCount = year !== '' && month !== '' ? daysInMonth(Number(year), Number(month)) : 31
  const days = Array.from({ length: dayCount }, (_, index) => index + 1)

  // An incomplete date stays empty so the validation backstop can name the field.
  const composedDate =
    year === '' || month === '' || day === ''
      ? ''
      : composeDate(Number(year), Number(month), Number(day))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = validateExpense({ amount, category, date: composedDate })
    if (!result.ok) {
      setError(result)
      return
    }

    setError(null)
    onAdd(result.value)
  }

  // Absent rather than false on the fields that are fine, so the marker only
  // appears where it means something.
  function ariaInvalid(field: ExpenseField) {
    return error?.field === field ? ('true' as const) : undefined
  }

  // Tie the message to the offending control so assistive tech announces why (RVW-014).
  function ariaDescribedBy(field: ExpenseField) {
    return error?.field === field ? ERROR_ID : undefined
  }

  return (
    <form onSubmit={handleSubmit}>
      {error !== null && (
        <p className="alert" role="alert" id={ERROR_ID}>
          <span aria-hidden="true">⚠ </span>
          {error.message}
        </p>
      )}

      <label>
        Amount
        <input
          type="number"
          step="0.01"
          value={amount}
          aria-invalid={ariaInvalid('amount')}
          aria-describedby={ariaDescribedBy('amount')}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>

      <label>
        Category
        <select
          value={category}
          aria-invalid={ariaInvalid('category')}
          aria-describedby={ariaDescribedBy('category')}
          onChange={(event) => setCategory(event.target.value as Category)}
        >
          {CATEGORIES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend>Date</legend>

        <label>
          Year
          <select
            value={year}
            aria-invalid={ariaInvalid('date')}
            aria-describedby={ariaDescribedBy('date')}
            onChange={(event) => {
              setYear(event.target.value)
              // The previously chosen day may not exist in the new year (e.g. 29 Feb),
              // so re-sync it exactly as the month handler does.
              setDay('')
            }}
          >
            <option value="">Select year</option>
            {YEARS.map((value) => (
              <option key={value} value={String(value)}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label>
          Month
          <select
            value={month}
            aria-invalid={ariaInvalid('date')}
            aria-describedby={ariaDescribedBy('date')}
            onChange={(event) => {
              setMonth(event.target.value)
              // The previously chosen day may not exist in the new month.
              setDay('')
            }}
          >
            <option value="">Select month</option>
            {MONTHS.map((name, index) => (
              <option key={name} value={String(index + 1)}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Day
          <select
            value={day}
            aria-invalid={ariaInvalid('date')}
            aria-describedby={ariaDescribedBy('date')}
            onChange={(event) => setDay(event.target.value)}
          >
            <option value="">Select day</option>
            {days.map((value) => (
              <option key={value} value={String(value)}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <button type="submit">Add</button>
    </form>
  )
}
