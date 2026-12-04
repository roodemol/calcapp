// A unique id for an expense.
//
// crypto.randomUUID() is only defined in a secure context (HTTPS/localhost) and newer
// browsers; on plain HTTP it is undefined and calling it threw *outside* the save guard,
// losing the entry (RVW-044 / REQ-003). This prefers randomUUID when present and falls
// back to a simple unique id otherwise, so adding an expense never throws.
export function generateId(
  source: { randomUUID?: unknown } | null | undefined = globalThis.crypto,
): string {
  if (source && typeof source.randomUUID === 'function') {
    return (source.randomUUID as () => string)()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
