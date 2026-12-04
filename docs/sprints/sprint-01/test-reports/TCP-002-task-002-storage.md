---
gse:
  id: TCP-002
  type: test-campaign
  title: "Test Campaign TCP-002 — TASK-002 (browser-storage guard)"
  sprint: 1
  status: done
  created: "2026-12-04"
  author: agent
  traces:
    derives_from: [TASK-002]
    implements: [REQ-002, DES-001]
    decided_by: [DEC-004, DEC-008, DEC-009]
---

# Test Campaign — TCP-002 · TASK-002

> Canonical run (spec §6.3) for TASK-002 — the browser-storage guard on the read, add-write
> and delete-write paths. Run from the task worktree `.worktrees/sprint-01-feat-storage-error-guard`
> on branch `gse/sprint-01/feat/storage-error-guard` (based on TASK-001).

## Result

- **Tests:** 76 passed / 76 (9 files) — ❌ 0 failed
- **New checks this task:** 11 (TST-005, TST-010, TST-011, TST-012, TST-020, TST-025)
- **Coverage:** 98.42% statements · 97.36% branch · 97.56% functions (minimum 60%)
- **Lint:** clean · **Build:** clean (type-check + bundle)

## Commits

| Commit | Message |
|--------|---------|
| `cd9094b` | `test: acceptance checks for the storage guard (REQ-002)` (RED) |
| `3ff30f0` | `feat: guard browser-storage reads, add-writes and delete-writes (REQ-002)` (GREEN) |

## Covered behaviour

| TST | What it proves | Result |
|-----|----------------|--------|
| TST-005 | `readExpenses` reports failure (never throws); unreadable data is not "empty" | ✅ |
| TST-010 | A failed save keeps the expense on screen and warns — no navigation | ✅ |
| TST-011 | A failed read shows a distinct error state (not "No expenses yet") | ✅ |
| TST-012 | The add flow refuses to overwrite data it could not read | ✅ |
| TST-020 | Focus moves to the warning on a failed save | ✅ |
| TST-025 | A failed delete is reported, not crashed | ✅ |

## Design notes

- `readExpenses() → { ok: true; expenses } | { ok: false }` — `{ ok: false }` for a thrown
  `getItem`, unparseable JSON, or a non-array; `{ ok: true, expenses: [] }` only when nothing is
  stored (DEC-009). `loadExpenses()` stays a best-effort wrapper returning `[]`.
- The dashboard renders a **distinct error-empty state** (`Total: —`, message, *Try again*) — it
  never claims "no expenses" while the read has failed (UX-001).
- `saveExpenses()` still throws on a failed write; the callers catch it.
