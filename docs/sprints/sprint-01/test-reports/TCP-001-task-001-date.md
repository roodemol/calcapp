---
gse:
  id: TCP-001
  type: test-campaign
  title: "Test Campaign TCP-001 — TASK-001 (expense date dropdowns)"
  sprint: 1
  status: done
  created: "2026-12-04"
  author: agent
  traces:
    derives_from: [TASK-001]
    implements: [REQ-001, DES-002, DES-004]
---

# Test Campaign — TCP-001 · TASK-001

> Canonical run (spec §6.3) for TASK-001 — the expense date rule and the three synced
> dropdowns. Run from the task worktree `.worktrees/sprint-01-feat-expense-dates` on branch
> `gse/sprint-01/feat/expense-dates`.

## Result

- **Tests:** 64 passed / 64 (8 files) — ❌ 0 failed
- **New checks this task:** 18 (TST-001, TST-002, TST-003, TST-004, TST-013, TST-018, TST-021, TST-022)
- **Coverage:** 99.01% statements · 96.87% branch · 100% functions (minimum 60%)
- **Lint:** clean · **Build:** clean (type-check + bundle)

## Commits

| Commit | Message |
|--------|---------|
| `6253d1c` | `test: acceptance checks for the expense date rule (REQ-001)` (RED) |
| `95e77f7` | `feat: three synced date dropdowns for the expense date (REQ-001)` (GREEN) |

## Covered behaviour

| TST | What it proves | Result |
|-----|----------------|--------|
| TST-001 | `daysInMonth` returns real day counts, leap years included | ✅ |
| TST-002 | The parts compose into a zero-padded `YYYY-MM-DD` | ✅ |
| TST-003 | Malformed/impossible dates are refused; valid dates trimmed | ✅ |
| TST-004 | Validation never throws, for any input shape | ✅ |
| TST-013 | The day list adapts to the chosen month/year | ✅ |
| TST-018 | The three date controls are labelled and grouped | ✅ |
| TST-021 | 29 February accepted only in a leap year | ✅ |
| TST-022 | An empty date is refused with a `role="alert"` message | ✅ |

## Notes

- Coverage had to be run with `--coverage.exclude='**/node_modules/**'`: the project's config
  excludes `.worktrees/**`, which also excludes the sources when the suite runs *inside* a
  worktree. Cosmetic only — the tests are unaffected.
- TST-014 (backstop validation surfaced in the UI) is exercised by the existing
  `ExpenseForm` "marks the offending field" test; its marker is not yet in the test name.
