---
gse:
  id: TCP-003
  type: test-campaign
  title: "Test Campaign TCP-003 — TASK-004 (friendly error screen)"
  sprint: 1
  status: done
  created: "2026-12-04"
  author: agent
  traces:
    derives_from: [TASK-004]
    implements: [REQ-004, DES-003]
    decided_by: [DEC-006]
---

# Test Campaign — TCP-003 · TASK-004

> Canonical run (spec §6.3) for TASK-004 — the friendly error screen for unknown paths and
> render errors. Run from the task worktree `.worktrees/sprint-01-feat-error-screen` on branch
> `gse/sprint-01/feat/error-screen` (based on TASK-001 + TASK-002).

## Result

- **Tests:** 80 passed / 80 (10 files) — ❌ 0 failed
- **New checks this task:** 4 (TST-015, TST-016, TST-017, TST-019)
- **Coverage:** 98.48% statements · 97.36% branch · 97.67% functions (minimum 60%)
- **Lint:** clean · **Build:** clean

## Commits

| Commit | Message |
|--------|---------|
| `bf73288` | `test: acceptance checks for the friendly error screen (REQ-004)` (RED — verified failing) |
| `844839e` | `feat: friendly error screen for unknown paths and render errors (REQ-004)` (GREEN) |

## Covered behaviour

| TST | What it proves | Result |
|-----|----------------|--------|
| TST-015 | An unknown path shows a friendly heading + a link home | ✅ |
| TST-016 | A page that throws while rendering shows the same screen | ✅ |
| TST-017 | The screen never echoes the raw error message | ✅ |
| TST-019 | Heading, focus, page title and a real link home | ✅ |

## Design notes

- `ErrorScreen` renders a **fixed static message** and never interpolates the router error
  object (DES-003 invariant LOW-2).
- Wired as the router's `errorElement` on the root route (`src/App.tsx`), so it catches both
  unknown paths (404) and render errors (DEC-006).
- Focus moves to the `<h1>` on mount; `document.title` is set.
- _Inform:_ the error screen replaces the whole layout, so the top navigation is not shown on
  it — the "Back to Dashboard" link covers the way home. (The approved preview drew the nav;
  this is a small, reversible deviation.)
