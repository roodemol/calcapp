---
gse:
  id: TCP-004
  type: test-campaign
  title: "Test Campaign TCP-004 — TASK-008 (scale coverage, 1,000 expenses)"
  sprint: 1
  status: done
  created: "2026-12-04"
  author: agent
  traces:
    derives_from: [TASK-008]
    implements: [REQ-101]
    decided_by: [DEC-008]
---

# Test Campaign — TCP-004 · TASK-008

> Canonical run (spec §6.3) for TASK-008 — scale coverage (test-only task). Run from the task
> worktree `.worktrees/sprint-01-test-scale` on branch `gse/sprint-01/test/scale` (based on
> TASK-001 + TASK-002 + TASK-004).

## Result

- **Tests:** 82 passed / 82 (11 files) — ❌ 0 failed
- **New checks this task:** 2 (TST-027, TST-028)
- **Coverage:** 98.48% statements · 97.36% branch
- **Lint:** clean · **Build (type-check + bundle):** clean

## Commits

| Commit | Message |
|--------|---------|
| `c9c8aa7` | `test: add 1,000-expense scale coverage (REQ-101)` |
| `b58defd` | `test: type the scale test data (REQ-101)` |

## Covered behaviour

| TST | What it proves | Result |
|-----|----------------|--------|
| TST-027 | The dashboard lists 1,000 expenses and shows the correct monthly total | ✅ |
| TST-028 | Adding one more when 1,000 exist appends it (1,001) — read-before-write at volume | ✅ |

## Notes

- Test-only task: no production code changed; the app already handled 1,000 rows.
- **Caught during this task:** the first version of TST-027 dated the sample data in a fixed
  month (`2026-11`) while the dashboard totals the *current* month — a test bug (not a product
  bug). Fixed to use the current month.
- The soft timing budget from the strategy is treated as informational only (jsdom ≠ a real
  browser); the checks assert correctness, not wall-clock speed.
