---
gse:
  type: preview
  sprint: 1
  branch: gse/sprint-01/integration
  preview_variant: static
  scaffold_path: ""
  traces:
    derives_from: [REQ-001, REQ-002, REQ-004, DES-001, DES-002, DES-003, TASK-001, TASK-002, TASK-004]
    implements: [REQ-001, REQ-002, REQ-004]
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Preview — Sprint 1

> Static preview (text drawings + interaction notes) of the three sprint changes.
> Disposable — it exists only to validate direction before production. Nothing on this
> page is code.

## Preview Variant

- **Variant:** static
- **Rationale:** CalcApp is an existing, working React SPA; the three sprint changes are
  small enhancements to already-built screens. The skill's generic recommendation for the
  `web` domain is `scaffold`, but that variant targets **greenfield** projects (a minimal
  runnable project that later becomes the PRODUCE base). Here a scaffold would duplicate
  the working app and would conflict with the project's test-first rule (`AGENTS.md` §1).
  Static drawings are the lighter, correct fit. _Deliberate, explained deviation — surfaced
  at the variant Gate and chosen by the user._
- **Scaffold path:** — (not applicable)

---

## UI Previews

The app has one shared layout — a top navigation (`Dashboard`, `Add Expense`) and a `<main>`
area — so each drawing below shows the whole screen as the user sees it.

### TASK-001 — Capturing and validating the expense date (Add Expense)

The date is entered with **three synced dropdowns** (DEC-007 / DES-004). Normal state:

```
 ┌───────────────────────────────────────────────┐
 │  [Dashboard]    [Add Expense]                 │
 ├───────────────────────────────────────────────┤
 │  Add Expense                                  │
 │                                               │
 │  Amount    [ 42.50          ]                │
 │  Category  [ Food         ▾ ]                │
 │  Date      Year  [ 2026 ▾ ]  Month [ Nov ▾ ] │
 │            Day   [ 10   ▾ ]                  │
 │                                               │
 │  [ Add ]                                      │
 └───────────────────────────────────────────────┘
```

The **day list adapts** to the chosen month and year — e.g. February offers only 1–28
(1–29 in a leap year), so 31 February cannot be chosen:

```
 │  Date      Year  [ 2025 ▾ ]  Month [ Feb ▾ ] │
 │            Day   [ 28   ▾ ]   ← only 1..28   │
```

Interactions:
- Choosing a **year or month** rebuilds the **day** options to the real number of days for that
  month (leap years included). An impossible date **cannot be selected**.
- The three parts are composed into a single `YYYY-MM-DD` value for storage, so the dashboard,
  totals and existing data are unchanged.
- Validation is **kept as a backstop**: if a malformed or impossible value ever reaches the
  domain check (e.g. assigned outside the UI), the app marks the date field, shows a message
  announced with `role="alert"`, and saves nothing. The **exact message wording** is finalised
  in PRODUCE.
- The three dropdowns carry individual labels, are grouped under a single **Date** label, and
  are reachable in one keyboard order (year → month → day).

### TASK-002 — A failed save never loses the expense (Add Expense, on write failure)

```
 ┌───────────────────────────────────────────────┐
 │  [Dashboard]    [Add Expense]                 │
 ├───────────────────────────────────────────────┤
 │  Add Expense                                  │
 │                                               │
 │  ⚠ Could not save your expense. Nothing was   │  ← role="alert"
 │    lost — please try again.                   │
 │                                               │
 │  Amount    [ 42.50          ]  (kept)        │
 │  Category  [ Food         ▾ ]  (kept)        │
 │  Date      [ 2026-11-10     ]  (kept)        │
 │                                               │
 │  [ Add ]                                      │
 └───────────────────────────────────────────────┘
```

Interactions:
- On a **write failure**, the app **stays on the form** with every entered value intact and
  shows the message; it does **not** navigate home as if the save had succeeded (today it
  does — that is the bug, `RVW-5`).
- Pressing **Add** again retries; a later success navigates home as usual.

### TASK-002 — A failed read never blanks the dashboard (Dashboard, on read failure)

```
 ┌───────────────────────────────────────────────┐
 │  [Dashboard]    [Add Expense]                 │
 ├───────────────────────────────────────────────┤
 │  CalcApp                                      │
 │  Total: —                                     │
 │                                               │
 │  ⚠ Could not read your saved expenses.        │  ← role="alert"
 │    Your saved data is still in the browser.   │
 │    [ Try again ]                              │
 └───────────────────────────────────────────────┘
```

Interactions:
- On a **read failure**, the dashboard shows the message `role="alert"` and an **empty list**
  (no rows) instead of a blank page or a crash — as REQ-002 AC2 requires.
- It shows a **distinct error state**, *not* the normal "No expenses yet" reassurance or
  `Total: 0.00`: claiming "no expenses" while the read has failed would read as permanent
  data loss and undercut the sprint's reliability promise. The total shows `—` and a
  **Try again** control is offered. _(UX-001, HIGH — resolved here before the validation Gate.)_
- The app **does not** treat the unreadable data as "no data" and overwrite it: the add flow
  reads first and refuses to write when the read failed (`DES-001`).

### TASK-004 — A helpful screen for unknown pages and render errors

```
 ┌───────────────────────────────────────────────┐
 │  [Dashboard]    [Add Expense]                 │
 ├───────────────────────────────────────────────┤
 │                                               │
 │        Oops — this page isn't available       │
 │                                               │
 │        The page you asked for doesn't exist,  │
 │        or it failed to load.                  │
 │                                               │
 │        ← Back to Dashboard                    │
 │                                               │
 └───────────────────────────────────────────────┘
```

Interactions:
- Opening an unknown path (e.g. `/nonsense`) → this friendly screen with a **link home**,
  not a blank page or the browser's default error.
- If a page **throws while rendering**, the same screen appears (wired as the router's
  `errorElement`, `DES-003`).
- The screen renders a **fixed static message only** — it never echoes the raw error text
  (`LOW-2`), so no internal detail leaks.

Responsive: the existing app is a single-column layout; the drawings above stay unchanged on
narrow screens (each form field label stacks above its input, as today).

---

## API Previews

None — CalcApp has no server. All data lives in the browser.

## Architecture Previews

No structural change this sprint: the same three routes (`/`, `/add`, plus the router error
surface) and the same two data modules (`expense.ts`, `storage.ts`). See `design.md` §Component
Diagram.

## Data Previews

No schema change. An expense stays `{ amount, category, date, id? }` under the single storage
key `calcapp.expenses`.

## Feature Walkthroughs

### Walkthrough A — An impossible date cannot be entered (REQ-001)

1. The user opens **Add Expense**.
2. They enter an amount and category, then set the date with the three dropdowns: year `2026`,
   month `February`.
3. The **day** dropdown now offers only **1–28** (2026 is not a leap year) — 31 February simply
   is not available to pick.
4. They pick day `10`, press **Add**, and the app stores `2026-02-10` and returns to the
   dashboard, where the expense is included in that month's total.
5. _Backstop:_ if a malformed date ever reached the form from outside the UI, the app would mark
   the date field with a `role="alert"` message and save nothing.

### Walkthrough B — A storage hiccup does not cost the user their entry (REQ-002)

1. The user opens **Add Expense** and fills in a valid expense.
2. The browser's storage rejects the write (e.g. private mode, quota, a locked-down profile).
3. The app shows "could not save" and **keeps** the entered values on screen.
4. Once storage recovers, the user presses **Add** again and the expense is saved.
5. Separately, if storage cannot be **read** when the dashboard loads, the dashboard shows a
   message and an empty list — the app never treats unreadable data as empty and overwrites it.

### Walkthrough C — No dead ends (REQ-004)

1. The user follows a stale link to a path that no longer exists.
2. The app shows the friendly "page isn't available" screen with a link back to the dashboard.
3. The user clicks the link and is back on the dashboard.

---

## Import Previews

None — no external sources are imported in this sprint.

## Inform-tier Decisions

> Low-risk autonomous decisions made during preview. Each was individually below the Gate
> threshold (P7). Reviewed as a batch at activity closure — the user can promote any to a Gate.

- Rendered the preview as **text drawings in `preview.md`** rather than a scaffold (variant
  chosen at the Gate; recorded above).
- Showed **whole screens including the shared navigation**, because the app reuses one layout,
  so a screen is the honest unit of review.
- Wrote **illustrative message wording** and marked the exact strings as PRODUCE-time choices,
  since the requirements fix only the behaviour and the `role="alert"` announcement.
- Included one drawing per acceptance criterion (date capture, write failure, read failure,
  unknown path) rather than one combined drawing, so each can be checked off independently.
- Kept the existing visual style (plain single-column form); no styling proposal was in scope
  for this sprint.
- Adopted the user's date-input change (three synced dropdowns) as a **Gate** decision, recorded
  as DEC-007 / DES-004 — not an inform-tier choice.

## UX Notes

> Appended by `/gse:preview` Step 2.5 — UX heuristic pass (Nielsen + WCAG AA). HIGH findings
> are resolved before the validation Gate; MEDIUM findings are surfaced to the user as "things
> to watch"; LOW findings are recorded here for PRODUCE and REVIEW. _(Reviewer: `ux-advocate`.)_

**Resolved before the Gate (HIGH):**

- **UX-001** — The read-failure dashboard no longer shows "No expenses yet" / `Total: 0.00`;
  it uses a distinct error-empty state (message + `—` total + *Try again*). Folded into the
  TASK-002 drawing above. *(Nielsen 9; WCAG 1.4.1 / 3.3.1.)*

**Carried to PRODUCE / REVIEW (LOW):**

- **UX-005** — Error screen: give it an `<h1>`, move focus to it on mount, update
  `document.title`, and implement "Back to Dashboard" as a semantic link (`Link`), not a
  button. _(TASK-004.)_
- **UX-006** — Verify at PRODUCE: error text/border contrast ≥ 4.5:1 / 3:1 and that the nav's
  active-page indicator is not colour-only. _(Whole preview; no colours are fixed in a text
  preview.)_
- **UX-007** — Clarify at PRODUCE whether the date field's shown value is a placeholder or a
  pre-filled default; if pre-filled, confirm it is intentional and editable/trimmable.
  _(TASK-001 normal state.)_

**Accepted at the validation Gate (MEDIUM → folded into PRODUCE):** UX-002 (programmatic
field↔message association: `aria-invalid` + `aria-describedby` + non-colour cue) and UX-003
(focus movement on failure). UX-004 (an upfront `YYYY-MM-DD` format hint) is **superseded by
DEC-007** — three synced dropdowns remove the free-typed format entirely, so no hint is needed.
