import { generateId } from '../src/id'

// RVW-044 / REQ-003 — id generation must work without a secure context.
describe('TST-026 generateId', () => {
  it('uses crypto.randomUUID when it is available', () => {
    expect(generateId({ randomUUID: () => 'uuid-123' })).toBe('uuid-123')
  })

  it('falls back to a unique id when crypto.randomUUID is unavailable', () => {
    const id = generateId({}) // e.g. a non-secure context: no randomUUID

    expect(id).toMatch(/^id-/)
    expect(generateId({})).not.toBe(id)
  })

  it('falls back when there is no crypto at all', () => {
    expect(generateId(null)).toMatch(/^id-/)
    expect(generateId(undefined)).toEqual(expect.any(String))
  })
})
