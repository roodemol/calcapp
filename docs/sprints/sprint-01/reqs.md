---
gse:
  type: requirement
  sprint: 1
  branch: gse/sprint-01/integration
  elicitation_summary: "User's words: 'Reliable, it's important not to lose expenses' and 'It should never crash.' Agent reformulation: the quality priorities for this cycle are reliability (no expense is ever lost) and robustness (the app copes with bad input and unexpected storage behaviour instead of crashing)."
  traces:
    derives_from: [PLN-001]
    decided_by: []
  status: approved
  created: "2026-12-03"
  updated: "2026-12-04"
---

# Requirements — Sprint 1

> Goal (revised): **v0.1 polish — harden input handling and error handling.**
> Sprint trimmed to TASK-001, TASK-002, TASK-004 (5 points). TASK-003, TASK-005 and TASK-006 returned to the backlog pool.
>
> ID convention: REQ-001..REQ-099 for functional requirements, REQ-101..REQ-199 for non-functional requirements.

## Functional Requirements

### REQ-001 — The expense date is captured safely and stored cleanly

- **Type:** functional
- **Actor:** the app's user (a person tracking their own expenses)
- **Capability:** the app prevents an impossible date from being entered and stores a clean `YYYY-MM-DD` value
- **Rationale:** so a mistyped or impossible date cannot silently vanish from the monthly total
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the user chooses a year and a month, when the day options are shown, then only **real days for that month/year** are offered (e.g. February offers 1–28 in a common year, 1–29 in a leap year), and the stored value is `YYYY-MM-DD` and counts toward that month's total.
  2. Given a malformed or impossible date that ever reaches validation (e.g. assigned outside the UI), when the user saves, then a message names the date field (announced with `role="alert"`) and nothing is saved.
- **Traces:** derives_from (TASK-001) | tested_by (TST-001, TST-002, TST-003, TST-004, TST-013, TST-014, TST-018, TST-021, TST-022, TST-026)

> **Amended 2026-12-04 (DEC-007).** The date is now entered via **three synced dropdowns**
> (year / month / day) rather than a free text field, so criterion 2's "type a bad date"
> scenario no longer occurs through the UI — validation is kept as a backstop. Criterion 1 was
> rephrased accordingly (previous wording covered trimming stray spaces around a typed date).

### REQ-002 — A failed save never loses the expense

- **Type:** functional
- **Actor:** the app's user
- **Capability:** the app handles browser-storage failures on both read and write
- **Rationale:** so a storage problem cannot destroy the user's entry or blank the dashboard
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given storage fails when **writing**, when the user submits a valid expense, then the app stays on the form with the entered values intact and shows a message (`role="alert"`); it does not navigate away as if it succeeded.
  2. Given storage fails when **reading**, when the dashboard loads, then the app shows a **distinct error state** — a message (`role="alert"`) plus an empty list, with the total shown as `—` and **not** the normal "No expenses yet" reassurance, and a **Try again** control — instead of a blank screen or a false "no data" claim. *(Cites `preview.md §UX Notes UX-001`.)*
  3. Given storage fails when **deleting** an expense, when the user confirms the deletion, then the app shows a message (`role="alert"`) and keeps the list consistent — it neither crashes nor leaves the screen out of sync with storage.
- **Traces:** derives_from (TASK-002) | tested_by (TST-005, TST-010, TST-011, TST-012, TST-020, TST-025)

> **Amended 2026-12-04 (DEC-008).** Criterion 3 was added — the storage guard must cover the
> **delete** write path, not only the add flow. This closed a real gap: a failed delete could
> crash the dashboard (the delete handler writes to storage unguarded).

### REQ-004 — A helpful screen for unknown pages and render errors

- **Type:** functional
- **Actor:** the app's user
- **Capability:** the app shows a friendly screen when a page is unknown or fails to render
- **Rationale:** so the app never leaves the user on a blank page
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given the user opens a path that does not exist, when it loads, then a friendly message with a link home is shown.
  2. Given a page **throws while rendering**, when that happens, then the same friendly screen is shown, not a blank page.
- **Traces:** derives_from (TASK-004) | tested_by (TST-015, TST-016, TST-017, TST-019)

## Non-Functional Requirements

### REQ-101 — The app stays correct and responsive with 1,000+ expenses

- **Type:** non-functional (performance / scale)
- **Actor:** the app's user (a customer who keeps adding expenses over time)
- **Capability:** the app copes with a large stored history
- **Rationale:** customers accumulate expenses; the app must not break or bog down once the list is large
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given 1,000 stored expenses, when the dashboard loads, then all are listed and the **monthly total is correct**, with no error.
  2. Given 1,000 stored expenses, when the user adds another, then it is **appended** (1,001 stored) and the total updates.
  3. *(Soft / non-blocking)* the dashboard renders 1,000 rows in **under 1 second** on the reference machine — recorded as an **informational observation only**, never a hard failure (the test environment is not a real browser; see `test-strategy.md` §TST-027). *(Reworded per RVW-041 — the previous "generous budget" was not measurable.)*
- **Traces:** derives_from (TASK-008) | tested_by (TST-027, TST-028)

> **Added 2026-12-04 (DEC-008).** The reliability NFR drafted as REQ-005 stays in the pool;
> this scale NFR is brought into the sprint because customers will exceed 1,000 expenses in
> normal use.

## Deferred to the backlog pool

- **REQ-003** — Adding an expense works without a secure context (TASK-003) — drafted; task returned to the pool.
- **REQ-005** — Reliability goal, measurable (TASK-006) — drafted; task returned to the pool.

Their IDs stay reserved; they will be formalised when their tasks are planned into a sprint.

## Traceability Matrix

| Req ID  | Design            | Tests                                                              | Status   |
|---------|-------------------|--------------------------------------------------------------------|----------|
| REQ-001 | DES-002, DES-004  | TST-001, TST-002, TST-003, TST-004, TST-013, TST-014, TST-018, TST-021, TST-022, TST-026 | approved |
| REQ-002 | DES-001           | TST-005, TST-010, TST-011, TST-012, TST-020, TST-025              | approved |
| REQ-004 | DES-003           | TST-015, TST-016, TST-017, TST-019                                | approved |
| REQ-101 | —                 | TST-027, TST-028                                                  | approved |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Functionality     | Yes      | REQ-001, REQ-002, REQ-004 | — |
| Reliability       | Partial  | REQ-002      | full reliability NFR deferred (REQ-005 → pool) |
| Error handling    | Yes      | REQ-002, REQ-004 | — |
| Usability         | Partial  | REQ-001, REQ-002 (messages, `role="alert"`) | — |
| Performance       | Partial  | REQ-101      | scale (1,000+ expenses) covered; no latency SLA |
| Security          | No       | —            | not applicable (local data, no server) |
| Maintainability   | Partial  | REQ-101      | scale tests added (TASK-008); broader test-strengthening still pooled (TASK-005) |
| Accessibility     | Partial  | REQ-001, REQ-002 (labels, focus, `role="alert"`) | dropdown + error-screen a11y covered; broader audit deferred |
| Compatibility     | No       | —            | secure-context fallback deferred (TASK-003 → pool) |

## Open Questions

_Questions needing resolution before these requirements are finalised. Structured entries are auto-consumed by the activity-entry scan (spec P6)._

- **OQ-001** — REQ-002: how is a storage failure detected, and where does the message live (which component)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-002
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "Add readExpenses(): {ok:true, expenses} | {ok:false}; keep loadExpenses() unchanged so existing tests still pass. The add flow reads first and refuses to write on a failed read (prevents overwriting data it could not see); a failed write is caught, the form is kept, and a message is shown via role=alert."
  - answered_by: user
  - confidence: High
  - traces: [DEC-004]

- **OQ-002** — REQ-001: what exactly is the accepted date rule (regular expression plus calendar validity)?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-001
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "Accept only YYYY-MM-DD (pattern \d{4}-\d{2}-\d{2}) AND a real calendar date; reject 2026-13-01 and 2026-11-31. Trim stray spaces first and store the trimmed value."
  - answered_by: user
  - confidence: High
  - traces: [DEC-005]

- **OQ-003** — REQ-004: what does the friendly screen say, and how is it wired (React Router `errorElement`)?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-004
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "A small ErrorScreen component with a friendly message and a link home, wired as the router errorElement so it catches both unknown paths and render errors."
  - answered_by: user
  - confidence: High
  - traces: [DEC-006]
