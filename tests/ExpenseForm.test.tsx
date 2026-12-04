import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import ExpenseForm from '../src/ExpenseForm'
import * as expense from '../src/expense'

// The date is entered with three synced dropdowns (DEC-007 / DES-004).
function chooseDate(year: string, month: string, day: string) {
  fireEvent.change(screen.getByLabelText('Year'), { target: { value: year } })
  fireEvent.change(screen.getByLabelText('Month'), { target: { value: month } })
  fireEvent.change(screen.getByLabelText('Day'), { target: { value: day } })
}

describe('ExpenseForm', () => {
  it('exposes a labelled amount, category and date field', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    expect(screen.getByLabelText('Amount')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /date/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Year')).toBeInTheDocument()
    expect(screen.getByLabelText('Month')).toBeInTheDocument()
    expect(screen.getByLabelText('Day')).toBeInTheDocument()
  })

  it('calls onAdd once with exactly the entered values on submit', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    chooseDate('2026', '11', '10')
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith({ amount: 42.5, category: 'Food', date: '2026-11-10' })
  })

  // Submitting an invalid form must say what is wrong: doing nothing at all is
  // the worst possible answer to a click on Add.
  it('TST-023 reports the first offending field instead of submitting', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be a positive number')
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true')
  })

  it('marks the offending field, then clears the message and submits once it is fixed', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Date is required')
    expect(screen.getByLabelText('Year')).toHaveAttribute('aria-invalid', 'true')

    chooseDate('2026', '11', '10')
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith({ amount: 42.5, category: 'Food', date: '2026-11-10' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

// RVW-014 regression — the failure message must be programmatically tied to the
// offending control (and carry a non-colour cue), so assistive tech can announce why.
describe('TST-018 the validation message is linked to its field', () => {
  it('associates the message with the offending control', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '0' } })
    chooseDate('2026', '11', '10')
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    const alert = screen.getByRole('alert')
    const amount = screen.getByLabelText('Amount')

    expect(alert).toHaveAttribute('id', expect.any(String))
    expect(amount).toHaveAttribute('aria-describedby', alert.getAttribute('id'))
    // a non-colour cue, not colour alone
    expect(alert).toHaveTextContent('⚠')
  })
})

// TST-014 — a date-validation failure is announced and blocks submission. The synced
// dropdowns make an invalid date unselectable, so the backstop is exercised by
// injecting a failing result at the form boundary (the unreachable-UI case).
describe('TST-014 the date backstop is announced and blocks submission', () => {
  it('shows the message, marks the field, and does not call onAdd', () => {
    vi.spyOn(expense, 'validateExpense').mockReturnValue({
      ok: false,
      field: 'date',
      message: 'Date must be a real date like 2026-11-10',
    })

    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    chooseDate('2026', '11', '10')
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(/date/i)
    expect(screen.getByLabelText('Year')).toHaveAttribute('aria-invalid', 'true')
  })
})
