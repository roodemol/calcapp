---
gse:
  type: test
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [TASK-001, TASK-002, TASK-004, TASK-008, "preview.md §UX Notes"]
    implements: [REQ-001, REQ-002, REQ-004, REQ-101, DES-001, DES-002, DES-003, DES-004]
    decided_by: [DEC-004, DEC-005, DEC-006, DEC-007, DEC-008]
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Test Definitions — Sprint 1

> Test ID convention: TST-001..TST-009 for unit tests, TST-010..TST-019 for
> integration, TST-020..TST-029 for E2E, TST-030..TST-039 for policy tests.
> In this single-document form, each TST's `**Level:**` bullet is authoritative.
> E2E (TST-020..TST-029) is empty this sprint, so several integration checks, two
> performance checks, and one unit check were assigned IDs in that range as tests were
> added; the `Level:` bullet, not the number, tells you what each one is.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 25% / Integration 65% / Performance 5% / E2E 0% (deferred) / Policy 5%
- **Coverage target:** 60% (`.gse/config.yaml → testing.coverage.minimum`)
- **Framework:** vitest + @testing-library/react + jsdom (already installed; no new dependency)
- **Rationale:**
  1. **Domain** — a client-side React SPA: behaviour lives in the components and the
     domain/storage modules, so component-level integration tests (Testing Library) plus focused
     unit tests give the best value per line.
  2. **Risk** — the sprint exists to remove silent data loss (`RVW-4`, `RVW-5`): every test
     below targets a failure path (bad date, storage failure) rather than the happy path alone.
  3. **Must-priority requirements** — two of the three requirements are `must` (REQ-001,
     REQ-002); both get validation tests traced to their acceptance criteria.
- **Alternative considered:** **End-to-end browser tests** (Playwright / Cypress) driving the
  real app. Consequences — *Now:* a new dev dependency and a browser download, plus a slower,
  flakier suite for three small changes; *3 months:* more realistic coverage of the
  routing/storage integration, at the cost of maintenance; *1 year:* valuable, but the value is
  proportional to the number of real user flows, which is still tiny here. Kept as a future
  option (`--visual` / `--run --level e2e`) rather than adopted now.
- **Revisit when:** a new domain or sub-domain appears, a security-sensitive module is added, a
  HIGH quality gap is raised, or the app grows enough that a real browser runner earns its keep.
- **CI:** unit + integration + policy levels run on every push and pull request
  (`.github/workflows/ci.yml` → `npm run lint`, `npm run test:coverage`, `npm run build`).

**Test-first choice (`testing.strategy: auto` → `atdd`):** each code task that traces a REQ with
acceptance criteria starts from its acceptance test, seen failing, then the code — see the
"Recommended approach" note at the end.

## Unit Tests

### TST-001 — `daysInMonth` returns the real number of days

- **Implements:** REQ-001 · **Verifies:** DES-004
- **Component:** `src/expense.ts` (date helper)
- **Scenario:** day count for a given month/year, including leap years
- **Given:** a year and a month
- **When:** `daysInMonth(year, month)` is called
- **Then:** it returns 28/29/30/31 correctly — e.g. `(2026, 2) → 28`, `(2024, 2) → 29`,
  `(2026, 4) → 30`, `(2026, 1) → 31`
- **Edge cases:** February in a common year and a leap year; a century non-leap year (2100)
- **Level:** unit

### TST-002 — `composeDate` builds a well-formed `YYYY-MM-DD`

- **Implements:** REQ-001 · **Verifies:** DES-004
- **Component:** `src/expense.ts` (date helper)
- **Scenario:** the three dropdown values are combined into the stored format
- **Given:** year `2026`, month `2`, day `3`
- **When:** `composeDate(...)` is called
- **Then:** it returns exactly `2026-02-03` (zero-padded month and day)
- **Edge cases:** single-digit month/day; December (`12`)
- **Level:** unit

### TST-003 — `validateExpense` rejects a malformed or impossible date, naming the field

- **Implements:** REQ-001 · **Verifies:** DES-002, DEC-005
- **Component:** `src/expense.ts`
- **Scenario:** backstop validation of the date
- **Given:** a date that is not `YYYY-MM-DD` or not a real calendar date (`2026-13-01`,
  `2026-11-31`, `2026-1-1`, `10/11/2026`)
- **When:** `validateExpense` is called
- **Then:** it returns `{ ok: false, field: 'date', message: … }` and never throws
- **Edge cases:** empty date; a `2026-02-29` common year; a valid `2026-11-10`; a padded
  `" 2026-11-10 "` is **trimmed** and accepted as `2026-11-10` (DEC-005 invariant)
- **Level:** unit

### TST-004 — `validateExpense` returns a result for any input shape (never throws)

- **Implements:** REQ-001 · **Verifies:** DES-002 (interface invariant)
- **Component:** `src/expense.ts`
- **Scenario:** the documented "validation failures are returned, never thrown" invariant
- **Given:** concrete malformed inputs — `undefined`, `null`, `{}`, `{ amount: 'abc' }`,
  `{ date: undefined }`
- **When:** `validateExpense` is called with each
- **Then:** each returns an `{ ok: false, field, message }` result and **no exception escapes**
  (the runtime-checkable half of the invariant — the return *type* is enforced by the compiler)
- **Level:** unit

### TST-005 — `readExpenses` reports failure instead of throwing

- **Implements:** REQ-002 · **Verifies:** DES-001, DEC-004, DEC-009
- **Component:** `src/storage.ts`
- **Scenario:** the read guard against unreadable browser storage
- **Given:** `localStorage.getItem` throws, **or** the stored blob is unparseable, **or** it parses
  to a non-array
- **When:** `readExpenses()` is called
- **Then:** it returns `{ ok: false }` in each case (so the add flow will not overwrite unreadable
  data — DEC-009); `loadExpenses()` still returns `[]` (unchanged contract)
- **Edge cases:** nothing stored (`null`) → `{ ok: true, expenses: [] }`; a valid array with a few
  malformed rows → `{ ok: true }` with the bad rows dropped, good rows kept
- **Level:** unit

### TST-021 — Leap-year edge: 29 February is valid only in a leap year

- **Implements:** REQ-001 · **Verifies:** DES-004, DEC-005
- **Component:** `src/expense.ts`
- **Scenario:** the day rule respects leap years
- **Given:** `2024-02-29` (a leap year) and `2026-02-29` (a common year)
- **When:** the date is validated / the February day list is built
- **Then:** 2024 accepts 29 February; 2026 does not (its February day list stops at 28)
- **Edge cases:** 2100 (a century that is **not** a leap year), 2000 (a century that **is**)
- **Level:** unit

## Integration Tests

### TST-010 — A failed save keeps the expense and does not navigate away

- **Implements:** REQ-002 (AC1) · **Verifies:** DES-001, DEC-004
- **Components:** `AddExpense`, `ExpenseForm`, `storage.ts`
- **Scenario:** browser storage rejects the write
- **Setup:** render the add flow; make `saveExpenses` throw
- **Steps:** 1. enter a valid expense · 2. submit
- **Expected:** the form stays on screen with the entered values intact and a `role="alert"`
  message is shown; the app did **not** navigate to the dashboard
- **Teardown:** restore the storage mock
- **Level:** integration

### TST-011 — A failed read shows an error state, not the empty state

- **Implements:** REQ-002 (AC2) · **Verifies:** DES-001 · *(preview.md §UX Notes UX-001)*
- **Components:** `Home`, `storage.ts`
- **Scenario:** browser storage rejects the read on dashboard load
- **Setup:** render the dashboard; make `readExpenses`/`loadExpenses` report failure
- **Steps:** 1. dashboard mounts
- **Expected:** a `role="alert"` message is shown **and** the ordinary "No expenses yet"
  reassurance is **not** shown (no claim of "no data" while the read failed); the total is `—`
- **Level:** integration

### TST-012 — The add flow refuses to write when the read failed (no overwrite)

- **Implements:** REQ-002 · **Verifies:** DES-001, DEC-004
- **Components:** `AddExpense`, `storage.ts`
- **Scenario:** read-before-write guard
- **Setup:** `readExpenses` reports failure; spy on `saveExpenses`
- **Steps:** 1. attempt to add an expense
- **Expected:** `saveExpenses` is **not** called (unreadable data is never overwritten)
- **Level:** integration

### TST-013 — The day options adapt to the chosen month and year

- **Implements:** REQ-001 (AC1) · **Verifies:** DES-004, DEC-007
- **Components:** `ExpenseForm`
- **Scenario:** synced date dropdowns
- **Setup:** render the form
- **Steps:** 1. choose year `2026`, month `February` · 2. read the day options · 3. submit day `10`
- **Expected:** the day options are exactly 1–28 (no 29/30/31); on submit the value handed to
  `onAdd` is the `YYYY-MM-DD` string `2026-02-10`
- **Level:** integration

### TST-014 — A validation failure is announced and blocks submission

- **Implements:** REQ-001 (AC2) · **Verifies:** DES-002
- **Components:** `ExpenseForm`
- **Scenario:** backstop validation surfaces in the UI (the dropdowns cannot produce an invalid
  date, so this exercises the **backstop path** — the invalid composed value is injected via the
  form's own state, not by interaction)
- **Setup:** render the form with a forced-invalid composed date
- **Steps:** 1. submit
- **Expected:** a `role="alert"` message naming the date field is shown, the field is marked
  (`aria-invalid`), and `onAdd` is not called. *(Complements unit TST-003; TST-022 covers the
  reachable empty-date case.)*
- **Level:** integration

### TST-015 — An unknown path shows the friendly error screen with a link home

- **Implements:** REQ-004 (AC1) · **Verifies:** DES-003, DEC-006
- **Components:** router `errorElement`, `ErrorScreen`
- **Scenario:** navigation to a path that does not exist
- **Setup:** mount `routes` in a `createMemoryRouter` at `/nonsense`
- **Steps:** 1. render · 2. follow the home link
- **Expected:** a friendly heading plus a link back to `/`; clicking it lands on the dashboard
- **Level:** integration

### TST-016 — A render error shows the same screen, not a blank page

- **Implements:** REQ-004 (AC2) · **Verifies:** DES-003, DEC-006
- **Components:** router `errorElement`, `ErrorScreen`
- **Scenario:** a page throws while rendering
- **Setup:** mount a route whose element throws, under the same `errorElement`
- **Steps:** 1. render
- **Expected:** the friendly error screen is shown (not a blank page or the raw error)
- **Level:** integration

### TST-017 — `ErrorScreen` renders a fixed message and leaks no internals

- **Verifies:** DES-003 (invariant LOW-2)
- **Components:** `ErrorScreen`
- **Scenario:** the screen must not interpolate the router error object
- **Setup:** render with a crafted error object containing a sentinel string
- **Steps:** 1. render
- **Expected:** the sentinel string does **not** appear anywhere in the output
- **Level:** integration

### TST-018 — The date dropdowns are accessible

- **Implements:** REQ-001 · **Verifies:** DES-004 · *(preview.md §UX Notes UX-002)*
- **Components:** `ExpenseForm`
- **Scenario:** accessible labelling and keyboard order for the three dropdowns
- **Given:** the form is rendered
- **When:** the date controls are queried
- **Then:** each dropdown (year, month, day) has its own label, the three are grouped under a
  single **Date** label, and the tab order is year → month → day
- **Level:** integration

### TST-020 — Focus moves to the warning on a failed save

- **Implements:** REQ-002 · **Verifies:** DES-001 · *(preview.md §UX Notes UX-003)*
- **Components:** `AddExpense`, `ExpenseForm`
- **Scenario:** keyboard users notice the failure message
- **Setup:** render the add flow; make `saveExpenses` throw
- **Steps:** 1. enter a valid expense · 2. submit
- **Expected:** the `role="alert"` message is shown **and** focus is moved to it
- **Level:** integration

### TST-022 — An empty date is rejected with a visible message

- **Implements:** REQ-001 (AC2) · **Verifies:** DES-004, DES-002
- **Components:** `ExpenseForm`
- **Scenario:** submitting with no date chosen
- **Setup:** render the form; leave the date unset
- **Steps:** 1. enter a valid amount and category · 2. submit
- **Expected:** a `role="alert"` message naming the date field is shown and `onAdd` is **not**
  called (submission blocked — the field is re-asked, not accepted)
- **Level:** integration

### TST-023 — An empty amount is rejected with a visible message

- **Verifies:** design.md §Interface Contracts (`expense.ts`) + §Data Model (amount is a
  positive number) — **regression guard of the existing suite** (`tests/expense.test.ts`,
  `tests/ExpenseForm.test.tsx`); no REQ covers amount validation
- **Components:** `ExpenseForm`
- **Scenario:** submitting with the amount left empty
- **Setup:** render the form; leave **Amount** empty; choose a category and a date
- **Steps:** 1. submit
- **Expected:** a `role="alert"` message naming the amount field is shown and `onAdd` is **not**
  called (submission blocked)
- **Level:** integration

### TST-024 — A zero or negative amount is rejected with a visible message

- **Verifies:** design.md §Data Model (amount must be a positive number) — **regression guard of
  the existing suite** (`tests/expense.test.ts`, `tests/ExpenseForm.test.tsx`)
- **Components:** `ExpenseForm`
- **Scenario:** non-positive amounts are refused
- **Setup:** render the form; enter amount `0` or a negative value
- **Steps:** 1. submit
- **Expected:** a `role="alert"` message naming the amount field is shown and `onAdd` is **not**
  called
- **Edge cases:** `0`, `-5`, a non-numeric string
- **Level:** integration

### TST-019 — The error screen is a proper, accessible landing

- **Implements:** REQ-004 · **Verifies:** DES-003 · *(preview.md §UX Notes UX-005)*
- **Components:** `ErrorScreen`, router `errorElement`
- **Scenario:** the friendly screen behaves like a real page
- **Given:** an unknown path (or a route that throws)
- **When:** the error screen mounts
- **Then:** it renders an `<h1>` heading, moves focus to it, updates `document.title`, and
  "Back to Dashboard" is a real link (`role="link"`), not a button
- **Level:** integration

### TST-025 — A failed delete is reported, not crashed

- **Implements:** REQ-002 (AC3) · **Verifies:** DES-001
- **Components:** `Home`, `storage.ts`
- **Scenario:** storage fails while deleting an expense
- **Setup:** render the dashboard with expenses; make `saveExpenses` throw; confirm the deletion
- **Steps:** 1. click **Delete** · 2. confirm
- **Expected:** a `role="alert"` message is shown; the app does **not** crash; the visible list
  stays consistent with what is actually stored (no silent divergence)
- **Level:** integration

### TST-026 — An added expense counts toward the dashboard total

- **Implements:** REQ-001 · **Verifies:** DES-004, DES-002
- **Components:** `AddExpense` / `ExpenseForm` → `Home`
- **Scenario:** the end-to-end join between the add flow and the monthly total
- **Setup:** render the add flow; save a valid expense dated in the current month
- **Steps:** 1. submit · 2. land on the dashboard
- **Expected:** the new expense appears in the list **and** is included in that month's total
- **Level:** integration

## E2E Tests

> **Deferred this sprint.** No browser runner is installed (`testing.visual.enabled: false`).
> The routing/storage flows above are exercised through Testing Library against jsdom, which is
> sufficient for three small, local changes. A real browser runner is the alternative documented
> in the strategy and can be enabled later via `/gse:tests --setup` / `--visual`.

## Performance Tests

> Scale checks for a growing history (REQ-101). A *soft*, generous timing budget only —
> the test environment is jsdom, not a real browser, so wall-clock numbers are a proxy and
> must not make the suite flaky (P15).

### TST-027 — Dashboard handles 1,000 expenses

- **Implements:** REQ-101 · **Verifies:** scale correctness
- **Components:** `Home`, `storage.ts`
- **Scenario:** a large stored history (customer accumulates expenses over time)
- **Setup:** seed storage with 1,000 expenses, all dated within one month
- **Steps:** 1. render the dashboard
- **Expected:** all 1,000 rows are listed; the **monthly total is exactly correct**; no error.
  *(Soft)* it renders within a generous budget — logged, not a hard failure.
- **Level:** performance

### TST-028 — Adding an expense when 1,000 already exist

- **Implements:** REQ-101 · **Verifies:** DES-001 (read-before-write at volume)
- **Components:** `AddExpense`, `storage.ts`
- **Scenario:** the add flow with a large existing list
- **Setup:** seed storage with 1,000 expenses
- **Steps:** 1. add one more valid expense
- **Expected:** 1,001 are stored; the new expense is present; the total updates — exercising the
  read-before-write path with a large list
- **Level:** performance

## Policy Tests

> Enforce structural rules on the codebase via static analysis (no runtime). Baseline 5% of the
> pyramid (spec §6). **Proposed at Inform tier** — the user accepts, adjusts or declines.

### TST-030 — The domain module stays framework-free

- **Enforces:** `src/expense.ts` must not import from `react` or from `src/storage.ts`
  (the domain has no UI and no persistence dependency)
- **Source:** `design.md` §Architecture Overview + Technology Choices; DEC-005 ("hand-rolled
  pattern + calendar check", no new dependency)
- **Tool:** a small Vitest check that reads the source file and asserts its imports — **no new
  dependency** (the project locks its dependencies in `package-lock.json`)
- **Traces:** enforces: [DEC-005, design.md §Architecture Overview]
- **Level:** policy

## Test Data

| Dataset            | Purpose                                   | Location                          |
|--------------------|-------------------------------------------|-----------------------------------|
| Valid expense draft| Happy-path submissions                    | inline in each test                |
| Malformed dates    | Backstop validation (`2026-13-01`, …)     | inline (`it.each`)                 |
| Throwing storage   | Read/write failure paths                  | per-test mock of `localStorage`    |

## Coverage Map

| Requirement | Unit Tests | Integration | E2E | Risk |
|-------------|------------|-------------|-----|------|
| REQ-001     | TST-001, TST-002, TST-003, TST-004, TST-021 | TST-013, TST-014, TST-018, TST-022, TST-026 | — | high |
| REQ-002     | TST-005    | TST-010, TST-011, TST-012, TST-020, TST-025 | — | high |
| REQ-004     | —          | TST-015, TST-016, TST-017, TST-019 | — | medium |
| REQ-101 *(NFR)* | —      | TST-027, TST-028 *(performance)* | — | medium |
| Amount rule *(existing behaviour)* | *(existing suite)* | TST-023, TST-024 | — | medium |

## Notes

- **Count:** 25 checks — 6 unit (TST-001..005, TST-021), 16 integration
  (TST-010..020, TST-022..026), 2 performance (TST-027, TST-028), 1 policy (TST-030) — plus the
  existing test suite as the regression net.
- **Coverage guardrail:** minimum 60% (`.gse/config.yaml → testing.coverage.minimum`); must-
  priority requirements target 100% (REQ-001, REQ-002), should-priority 80% (REQ-004).
- **Review passes:** the **strategy review** (`[STRATEGY]`) was **skipped** — none of its
  auto-triggers fired (domain is not security-sensitive; sprint budget 6 ≤ 15; no flag). The
  **TST-spec review** (`[TST-SPEC]`) **ran** — 25 TSTs ≥ the 20 auto-trigger — and is recorded in
  `review.md` (0 HIGH / 6 MEDIUM / 6 LOW). Re-runnable via `/gse:tests --review-strategy` /
  `--review-specs`.
- **Recommended approach (`testing.strategy: auto` → `atdd`).** Write each acceptance test
  first (seen failing), then the code. Three reasons from this project: (1) the domain is a
  React SPA where the acceptance criteria map cleanly onto component tests; (2) the sprint's
  whole point is failure-path correctness, so a test-first safety net catches regressions as we
  harden storage and validation; (3) the two `must` requirements already carry Given/When/Then
  criteria, so the tests are the criteria written once. **Alternative considered:** test-after
  the code — *Now:* faster to the first green, but the failure paths are easy to forget once the
  happy path works; *3 months:* more escaped defects in exactly the storage/date code this
  sprint hardens; *1 year:* a weaker regression net. Not chosen here; the user may switch it.
