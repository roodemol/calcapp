import '@testing-library/jest-dom'
import { afterEach, beforeEach, vi } from 'vitest'

// Freeze the clock so date-derived behaviour (the form's year list, "this month") is
// deterministic. Without this the form tests only pass while the real current year is
// inside the dropdown's window (RVW-022). Only Date is faked, so timers / waitFor stay real.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-06-15T12:00:00'))
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
  vi.restoreAllMocks()
})
