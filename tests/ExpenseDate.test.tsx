import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import ExpenseForm from '../src/ExpenseForm'

// The date is now entered with three synced dropdowns (DEC-007 / DES-004).
// These acceptance tests check REQ-001: the day list adapts to the chosen
// month and year, the composed value is YYYY-MM-DD, and an empty date is refused.

describe('TST-013 the day list adapts to the chosen month and year', () => {
  it('offers only the real days of the chosen month', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2026' } })
    fireEvent.change(screen.getByLabelText('Month'), { target: { value: '2' } })

    const days = Array.from((screen.getByLabelText('Day') as HTMLSelectElement).options)
      .map((option) => option.value)
      .filter((value) => value !== '')

    expect(days).toEqual(Array.from({ length: 28 }, (_, i) => String(i + 1)))
  })

  it('composes the chosen parts into a YYYY-MM-DD value', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2026' } })
    fireEvent.change(screen.getByLabelText('Month'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Day'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledWith({ amount: 42.5, category: 'Food', date: '2026-02-10' })
  })
})

describe('TST-018 the date controls are accessible', () => {
  it('groups the three labelled controls under a single "Date" group', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    expect(screen.getByRole('group', { name: /date/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Year')).toBeInTheDocument()
    expect(screen.getByLabelText('Month')).toBeInTheDocument()
    expect(screen.getByLabelText('Day')).toBeInTheDocument()
  })
})

describe('TST-022 an empty date is refused with a visible message', () => {
  it('blocks submission and names the date field', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    // the date is deliberately left unset
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(/date/i)
  })
})
