import { CATEGORIES, composeDate, daysInMonth, validateExpense } from '../src/expense'

describe('CATEGORIES', () => {
  it('is the fixed list from the plan', () => {
    expect(CATEGORIES).toEqual(['Food', 'Transport', 'Housing', 'Leisure', 'Other'])
  })
})

describe('validateExpense', () => {
  it('accepts a valid expense', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it('normalises an amount given as a string', () => {
    const result = validateExpense({ amount: '42.5', category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it.each([0, -1, 'abc'])('TST-024 rejects the amount %j', (amount) => {
    const result = validateExpense({ amount, category: 'Food', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })

  it('rejects an empty category', () => {
    const result = validateExpense({ amount: 42.5, category: '', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects a category outside the fixed list', () => {
    const result = validateExpense({ amount: 42.5, category: 'Rent', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects an empty date', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/date/i)
  })

  it('reports the first offending field, amount before category', () => {
    const result = validateExpense({ amount: 0, category: '', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })
})

// TST-001 — daysInMonth returns the real number of days, leap years included
describe('TST-001 daysInMonth', () => {
  it.each([
    [2026, 1, 31],
    [2026, 2, 28],
    [2026, 4, 30],
    [2026, 12, 31],
  ])('returns %i for %i-%i', (year, month, expected) => {
    expect(daysInMonth(year, month)).toBe(expected)
  })

  it('handles leap years, including the century rule', () => {
    expect(daysInMonth(2024, 2)).toBe(29) // divisible by 4
    expect(daysInMonth(2000, 2)).toBe(29) // divisible by 400
    expect(daysInMonth(2100, 2)).toBe(28) // divisible by 100 but not 400
  })
})

// TST-002 — the three dropdown values compose into a clean YYYY-MM-DD
describe('TST-002 composeDate', () => {
  it('zero-pads the month and the day', () => {
    expect(composeDate(2026, 2, 3)).toBe('2026-02-03')
    expect(composeDate(2026, 12, 25)).toBe('2026-12-25')
  })
})

// TST-003 / TST-021 — the strict date rule (backstop)
describe('TST-003 strict date rule', () => {
  it.each(['2026-13-01', '2026-11-31', '2026-1-1', '10/11/2026', 'not-a-date'])(
    'rejects the malformed date %j',
    (date) => {
      const result = validateExpense({ amount: 1, category: 'Food', date })

      expect(result).toMatchObject({ ok: false, field: 'date' })
    },
  )

  it('accepts a real calendar date and trims stray spaces', () => {
    const result = validateExpense({ amount: 1, category: 'Food', date: ' 2026-11-10 ' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 1, category: 'Food', date: '2026-11-10' },
    })
  })
})

describe('TST-021 leap-year date rule', () => {
  it('accepts 29 February in a leap year', () => {
    expect(validateExpense({ amount: 1, category: 'Food', date: '2024-02-29' }).ok).toBe(true)
  })

  it('rejects 29 February in a common year', () => {
    expect(validateExpense({ amount: 1, category: 'Food', date: '2026-02-29' })).toMatchObject({
      ok: false,
      field: 'date',
    })
  })

  // RVW-040 regression — daysInMonth must not inherit Date's 0-99 → 1900+ remapping.
  it('computes small years correctly instead of remapping them to 1900-1999', () => {
    expect(daysInMonth(0, 2)).toBe(29) // year 0 is a leap year (proleptic Gregorian)
    expect(daysInMonth(4, 2)).toBe(29)
    expect(daysInMonth(99, 2)).toBe(28)
    expect(daysInMonth(100, 2)).toBe(28) // divisible by 100, not 400
    expect(daysInMonth(400, 2)).toBe(29) // divisible by 400
  })
})

// TST-004 — validation always returns a result, it never throws
describe('TST-004 validateExpense never throws', () => {
  it.each([undefined, null, {}, { amount: 'abc' }, { date: undefined }, { date: 123 }])(
    'returns a failure result for %j',
    (input) => {
      expect(() => validateExpense(input as never)).not.toThrow()
      expect(validateExpense(input as never).ok).toBe(false)
    },
  )
})
