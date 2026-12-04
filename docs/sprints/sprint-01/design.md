---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [TASK-001, TASK-002, TASK-004, TASK-008]
    implements: [REQ-001, REQ-002, REQ-004, REQ-101]
    tested_by: []
    decided_by: [DEC-004, DEC-005, DEC-006, DEC-007, DEC-008]
  status: approved
  created: "2026-12-03"
  updated: "2026-12-04"
---

# Design Decisions — Sprint 1

## Architecture Overview

CalcApp stays a small, client-side React SPA with no server. This sprint hardens two
boundaries — **input** (the expense date) and **persistence** (browser storage) — and adds a
single error surface for bad navigation and render failures. No new runtime dependency is
introduced.

## Design Decisions

### DES-001 — Storage failure detection: read-before-write with a result type

- **Context:** REQ-002 requires that a storage failure never loses an expense and never blanks the dashboard (RVW-5). Today `loadExpenses()` and `saveExpenses()` call browser storage unguarded.
- **Options Considered:**
  1. Wrap the calls, keep the signatures, add a result-returning `readExpenses()` — *pro: existing tests stay green; con: one extra function.*
  2. Change `loadExpenses()` to return a result — *pro: fewer functions; con: breaks the existing round-trip tests and the deliberate "read mirrors the write contract" rule.*
  3. A module-level error flag — *pro: no signature change; con: hidden global state, easy to misread.*
- **Decision:** Option 1.
- **Rationale:** keeps the existing read contract intact while giving the pages the failure signal they need; reading before writing prevents overwriting data that could not be read.
- **Trade-offs:** a second read function exists alongside the first; accepted for backward compatibility.
- **Implements:** REQ-002
- **Status:** accepted
- **Traces:** decided_by DEC-004

### DES-002 — Date validation: strict `YYYY-MM-DD` plus a calendar check

- **Context:** RVW-3/RVW-4 — the date is only checked for emptiness, so a non-ISO date reaches storage and is silently dropped from the monthly total.
- **Options Considered:**
  1. Strict pattern (`\d{4}-\d{2}-\d{2}`) plus a real-calendar check — *pro: deterministic, matches REQ-001; con: rejects some human formats.*
  2. Pattern only — *pro: simplest; con: accepts `2026-13-01`.*
  3. Parse with a `Date` object — *pro: lenient; con: locale- and implementation-dependent.*
- **Decision:** Option 1.
- **Rationale:** matches REQ-001's acceptance criteria exactly and is easy to test at the boundaries.
- **Trade-offs:** users must type the ISO form; accepted for a personal tracker.
- **Implements:** REQ-001
- **Status:** accepted
- **Traces:** decided_by DEC-005

### DES-003 — Error screen via the router `errorElement`

- **Context:** RVW-11 — no `errorElement` is configured, so unknown paths and render errors show the default screen or a blank page.
- **Options Considered:**
  1. `errorElement` plus an `ErrorScreen` component — *pro: one mechanism covers both cases; con: none significant.*
  2. A catch-all `*` route — *pro: simple; con: catches unknown paths but not render errors.*
  3. Per-route error boundaries — *pro: fine-grained; con: more code than needed here.*
- **Decision:** Option 1.
- **Rationale:** satisfies both of REQ-004's acceptance criteria with a single mechanism.
- **Trade-offs:** the `errorElement` replaces the catching route's element, so the **shared navigation is not shown** on the error screen — the "Back to Dashboard" link covers the way home. Accepted (recorded per RVW-045): a single-action landing is arguably cleaner than a nav with a second, redundant path.
- **Implements:** REQ-004
- **Status:** accepted
- **Traces:** decided_by DEC-006

### DES-004 — Date input UI: three synced dropdowns

- **Context:** REQ-001 amended at the preview Gate (DEC-007): an impossible date must be **prevented at input**, not merely rejected afterwards (Nielsen 5 — error prevention). The current form uses a single `<input type="date">`.
- **Options Considered:**
  1. Three synced dropdowns (year, month, day); the day list adapts to the selected month/year — *pro: impossible dates cannot be chosen; con: three interactions per entry, plus a days-in-month helper.*
  2. Hybrid — dropdowns for month/year plus a calendar picker for the day — *pro: familiar; con: mixed interaction model, more code.*
  3. Native `<input type="date">` + validation + a format hint — *pro: least code; con: still allows a malformed value to be submitted and then rejected.*
- **Decision:** Option 1.
- **Rationale:** removes the invalid-date class of input entirely while preserving the stored `YYYY-MM-DD` format, so the dashboard, totals and existing storage tests are unaffected.
- **Trade-offs:** more markup and a small days-in-month helper; three clicks instead of one. Accepted for the reliability gain.
- **Year range (documented per RVW-038):** the Year dropdown is bounded to **the current year and the five before it** (`currentYear−5 … currentYear`) so it stays short. Consequence: a **future-dated** expense cannot be entered today — widen the range (e.g. add `currentYear+1`) if scheduled or pre-paid expenses are ever needed.
- **Implements:** REQ-001
- **Status:** accepted
- **Traces:** decided_by DEC-007

## Component Diagram

```
App (routes, errorElement)
 ├─ Home (dashboard: list, total, delete) ──┐
 ├─ AddExpense (add flow) ──────────────────┤──> storage.ts ──> browser localStorage
 └─ ErrorScreen (unknown path / render error)│        │
                                             └──> expense.ts (validation rules)
ExpenseForm (amount, category, date selects + message) ──> expense.ts
```

## Interface Contracts

### Interface: expense.ts (domain)

- **Provider:** `src/expense.ts`
- **Consumer:** `ExpenseForm`, `AddExpense`, `storage.ts`
- **Contract:**
  - Input: an `ExpenseDraft` (`{ amount, category, date }`) or an `unknown` value
  - Helper exports: `daysInMonth(year, month) → number` (real days, leap-year aware); `composeDate(year, month, day) → string` (zero-padded `YYYY-MM-DD`) — consumed by `ExpenseForm` (DES-004). *(Added per RVW-025.)*
  - Output: `validateExpense(draft) → { ok: true } | { ok: false; field; message }`; `isCategory(value) → value is Category`
  - Errors: validation failures are returned, never thrown
  - Invariants: a date is accepted only when it matches `\d{4}-\d{2}-\d{2}` **and** is a real calendar date; the returned date is trimmed

### Interface: storage.ts (persistence boundary)

- **Provider:** `src/storage.ts`
- **Consumer:** `AddExpense`, `Home`
- **Contract:**
  - `readExpenses() → { ok: true; expenses: Expense[] } | { ok: false }` *(new)* — `{ ok: false }`
    when the blob is unreadable (`getItem` throws, unparseable JSON, or a non-array root);
    `{ ok: true, expenses: [] }` **only** when nothing is stored (`null`). A valid array keeps good
    rows and drops malformed ones. *(DEC-009)*
  - `loadExpenses() → Expense[]` *(unchanged; returns `[]` on any failure — a thin wrapper over `readExpenses()`)*
  - `saveExpenses(list) → void` *(unchanged; **throws** when the write fails)*
  - Errors: read failure is reported as `{ ok: false }`; write failure propagates to the caller
  - Invariants: **neither the add flow nor the delete flow may write when `readExpenses()` reports failure** — a failed delete must not crash and must not leave the screen out of sync with storage *(DEC-008)*
  - Invariants: the read guard keeps the rows it can render and **drops the ones it cannot** (a non-positive amount, an unknown category, a blank date) — so a malformed row never reaches, and crashes, the dashboard. Consequence: such a row is dropped on read and does not survive the next write; this is acceptable because the app no longer creates malformed rows (the write rule validates first). Protection against losing **unreadable** data is separate: an unreadable blob is reported as `{ ok: false }` and never overwritten (`DEC-009`). _(Reworded per RVW-042 — the previous "a stored row is never dropped" claim did not match the code.)_

### Interface: ErrorScreen (UI)

- **Provider:** `src/pages/ErrorScreen.tsx` *(new)*
- **Consumer:** the router (`errorElement` in `src/App.tsx`)
- **Contract:**
  - Output: a friendly message plus a link back to `/`
  - Errors: must not itself throw for any router error
  - Invariant: renders a **fixed static message only** — it never interpolates the router error object (`error.message`, `String(error)`, `error.data`). _(Security note LOW-2.)_

## Data Model

| Entity  | Key Fields                       | Relationships |
|---------|----------------------------------|---------------|
| Expense | `amount` (positive number), `category` (fixed list), `date` (`YYYY-MM-DD`), `id` (optional string) | stored as a list under `calcapp.expenses` |

## Shared State

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `stored_expenses` | `AddExpense`, `Home` | browser `localStorage`, single key `calcapp.expenses` | both pages must agree on the same expense list; there is no server | REQ-002 |

## Technology Choices

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|-------------------------|
| Date validation | regular expression + calendar check | deterministic, matches REQ-001 | `Date` parsing |
| Storage failure signal | result type on `readExpenses()` | keeps the existing contract (tests stay green) | throwing from `loadExpenses()` |
| Error UI | router `errorElement` | covers unknown paths **and** render errors | catch-all route |

## Open Questions

_No open design questions remain — OQ-001, OQ-002 and OQ-003 were resolved at the entry of this activity (see `reqs.md`)._

## Inform-tier Decisions

> Low-risk autonomous decisions made during design (Step 7 closure). Each was below the Gate threshold (P7).

- Kept `loadExpenses()` as a thin wrapper over `readExpenses()` instead of renaming or removing it (avoids touching existing tests).
- Named the new UI component `ErrorScreen` and placed it in `src/pages/` alongside the other pages.
- Placed the date rule in `src/expense.ts` (the domain module) rather than inside the form.
- Used a text-based component diagram instead of Mermaid (no renderer in the project).
- Did not introduce any new runtime dependency for validation (hand-rolled pattern + calendar check).

## Security Notes

_Appended by `/gse:design` Step 5.5 — design-time security pass (LOW findings only; no HIGH/MEDIUM findings)._

**Threat model:** single user, own machine, purely client-side — no server, no authentication, no network calls, no secrets. There is no trust boundary to cross.

- **LOW-1 — read guard vs. new write rule (data integrity).** DES-002 tightens the *write* path; the *read* guard keeps the rows it can render and **drops the rows it cannot** (non-positive amount, unknown category, blank date), so a bad row never reaches — and crashes — the dashboard. Consequence: a malformed row is dropped on read and does not survive the next write. This is acceptable because the app no longer **creates** malformed rows (the write rule validates first), and genuinely **unreadable** data is protected separately — `readExpenses()` reports `{ ok: false }` and the write is refused (`DEC-009`). _(Reworded per RVW-042: the previous "a stored row is never dropped" claim contradicted the code.)_
- **LOW-2 — ErrorScreen must not expose internals.** Resolved in the interface contract: the screen renders a fixed static message and never interpolates the router error object.
- **LOW-3 — supply chain (accepted).** The one risk that genuinely fits this threat model is a compromised npm dependency or browser extension reading `calcapp.expenses`. Mitigation: no new runtime dependency (see Technology Choices), lockfile + `npm ci`, and the `npm audit` check at `/gse:go`.
- **LOW-4 — no Content-Security-Policy (deferred).** Negligible for a local personal app; noted as a backlog hardening item should the app ever be deployed (`/gse:deploy`).
