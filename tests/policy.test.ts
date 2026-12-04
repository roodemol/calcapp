import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// TST-030 — the domain module must stay framework-free: it imports neither React
// (UI) nor the storage layer (persistence). Source: design.md §Architecture Overview;
// DEC-005 ("hand-rolled pattern + calendar check", no new dependency). Static check,
// no runtime — fast and deterministic.
describe('TST-030 domain boundaries', () => {
  it('keeps src/expense.ts free of react and storage imports', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/expense.ts'), 'utf8')
    const imports = [...source.matchAll(/from\s+['"](.+?)['"]/g)].map((match) => match[1])

    const forbidden = imports.filter((path) => path === 'react' || path.includes('storage'))

    expect(forbidden).toEqual([])
  })
})
