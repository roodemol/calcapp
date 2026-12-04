# Decision Journal

<!-- Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Authoritative format: spec §11. The `sprint:` field is REQUIRED. -->

<!-- Begin DEC entries below this line. Entries are appended chronologically. -->

### DEC-001 — Lifecycle mode: Full

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Work in Full lifecycle mode for CalcApp.
- **Context:** CalcApp is an existing React 19 / TypeScript app adopted into GSE-One. The complexity assessment found a real multi-file application with automated tests, a GitHub Actions CI pipeline and a Docker build.
- **Options considered:** 1. Full (recommended) — the complete guided path (requirements, design, preview, tests, build, review, fixes, lessons); 2. Lightweight — plan, requirements, build, deliver only; 3. Micro — build and deliver only.
- **Excluded alternative:** Micro — deliberately not offered as a realistic choice: the project is a maintained application with tests and CI, not a throwaway script.
- **Rationale:** The "CI/CD present" complexity rule points to Full; it also matches the course exercises (requirements, design, preview, tests, review, deliver, compound) and the example already written in `docs/tracking.md`. The user asked for a detailed comparison of the three modes before choosing.
- **Consequences:** Now — a few extra short steps before building; 3 months — richer, traceable documentation plus a review step that catches defects (as RVW-1/RVW-2 previously showed); 1 year — a clearer project history. Fully reversible (can switch to a lighter mode later).
- **Traces:** derives_from: []

### DEC-002 — Main line protected: save work via a branch, then merge

- **Sprint:** null
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Never commit directly onto the main line; save project-state and documents on a short-lived branch and merge it.
- **Context:** GSE-One needed to save project-state files (`.gse/config.yaml`, `.gse/profile.yaml`, `.gse/status.yaml`, `.gitignore`) and later a tracking-sheet update (`docs/tracking.md`). The project's `AGENTS.md` says the main line receives only the plan and merges of finished work; GSE-One's `protect_main` guardrail blocks direct main commits.
- **Options considered:** 1. Branch, then merge (chosen); 2. Commit straight on main (guardrail override); 3. Discuss.
- **Excluded alternative:** Direct commit on main — excluded: it breaks the project's own rule, and the guardrail exists to keep unfinished work off the main line.
- **Rationale:** The guardrail blocked the direct commit (Hard guardrail). At the later tracking-sheet Gate the user explicitly asked to commit straight on main, was shown the consequence, and reversed to branch-then-merge. The agent did not override the guardrail on the user's behalf.
- **Consequences:** Now — a little extra ceremony per save; 3 months / 1 year — a main line that only ever contains reviewed, finished work. Low cost, easily reversible.
- **Traces:** derives_from: []

### DEC-003 — Git strategy: worktree

- **Sprint:** null
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Keep `git.strategy = worktree` (one separate working folder per task under `.worktrees/`).
- **Context:** Full mode defaults to `worktree`, but the project's `AGENTS.md` describes "one branch per task" with no extra folders — so the default was surfaced explicitly rather than left implicit.
- **Options considered:** 1. Switch to branch-only (matches `AGENTS.md`); 2. Keep worktree (chosen); 3. Discuss.
- **Excluded alternative:** branch-only — not excluded as unsafe; the user simply preferred the stronger isolation of worktrees.
- **Rationale:** The user chose the strongest isolation. `.worktrees/` is already git-ignored, so the extra folders do not clutter commits.
- **Consequences:** Now — extra `.worktrees/` directories appear when a task starts; later — cleaner parallel work and fewer branch-switch mistakes. Reversible to branch-only at any time.
- **Traces:** derives_from: []

### DEC-004 — Storage failure detection: read-before-write with a result type

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design
- **Decision:** Detect storage failures by wrapping the browser-storage calls and adding `readExpenses()` that returns success/failure; keep `loadExpenses()` unchanged; the add flow reads before writing and refuses to write when the read failed.
- **Context:** REQ-002 requires that a storage failure never loses an expense and never blanks the dashboard (RVW-5). Returning `[]` on any read failure would be indistinguishable from "no data" and could cause an overwrite of unreadable data.
- **Options considered:** A. Wrap the calls, keep the signatures, add a result-returning `readExpenses()` (chosen); B. change `loadExpenses()` to return a result; C. a module-level error flag.
- **Excluded alternative:** Option B — rejected: it would break the existing round-trip tests and the deliberate "the read guard mirrors the write contract" decision recorded in `storage.ts`.
- **Rationale:** preserves the existing contract (existing tests stay green) while giving the pages the failure signal they need; read-before-write prevents overwriting data that could not be read.
- **Consequences:** Now — one new function plus try/catch around two calls; 3 months — a reusable failure signal for future storage work; 1 year — no behavioural drift in the read contract.
- **Reversibility:** Low cost
- **Review trigger:** if a second consumer of the expense list appears, revisit the result shape.
- **Traces:** derives_from: [OQ-001, REQ-002] | impacts: [TASK-002] | supersedes: []

### DEC-005 — Date validation: strict `YYYY-MM-DD` plus a calendar check

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design
- **Decision:** Accept only `YYYY-MM-DD` (pattern `\d{4}-\d{2}-\d{2}`) **and** a real calendar date; trim stray spaces first and store the trimmed value.
- **Context:** RVW-3/RVW-4 — the date is only checked for emptiness, so non-ISO dates reach storage and are silently dropped from the monthly total.
- **Options considered:** A. Strict pattern plus a calendar check (chosen); B. pattern only (would accept `2026-13-01`); C. permissive parsing via a `Date` object.
- **Excluded alternative:** Option C — rejected: `Date` parsing is locale- and implementation-dependent and would accept ambiguous formats.
- **Rationale:** matches REQ-001's acceptance criteria exactly; deterministic and easy to test.
- **Consequences:** Now — a small pure function plus tests; 3 months — dates stay comparable by `slice(0, 7)`; 1 year — a stable stored format.
- **Reversibility:** Low cost
- **Review trigger:** if a date picker is introduced, revisit the accepted formats.
- **Traces:** derives_from: [OQ-002, REQ-001] | impacts: [TASK-001] | supersedes: []

### DEC-006 — Error screen via the router `errorElement`

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design
- **Decision:** Add an `ErrorScreen` component with a friendly message and a link home, and wire it as the router's `errorElement`.
- **Context:** RVW-11 — no `errorElement` is configured, so unknown paths and render errors show the default screen or a blank page.
- **Options considered:** A. `errorElement` plus an `ErrorScreen` component (chosen); B. a catch-all `*` route; C. per-route error boundaries.
- **Excluded alternative:** Option B — rejected: a catch-all route catches unknown paths but not render errors.
- **Rationale:** one mechanism satisfies both of REQ-004's acceptance criteria.
- **Consequences:** Now — one component plus one route field; 3 months — a single place for error UX; 1 year — no change.
- **Reversibility:** Low cost
- **Review trigger:** none foreseen.
- **Traces:** derives_from: [OQ-003, REQ-004] | impacts: [TASK-004] | supersedes: []

### DEC-007 — Date input UI: three synced dropdowns (year / month / day)

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-04
- **Activity:** /gse:preview (raised at the preview validation Gate; recorded via the cross-cutting design-decision path)
- **Decision:** Replace the single native date field on the Add Expense form with three synced dropdowns (year, month, day). The **day list adapts** to the selected month and year, so an impossible date (e.g. 31 February) cannot be chosen. The composed value is stored as `YYYY-MM-DD`. The `validateExpense` date rule is **kept as a backstop**.
- **Context:** REQ-001 requires that malformed or impossible dates never silently drop an expense from the monthly total (RVW-4). The preview showed a free date field plus a validation message; the user preferred to **prevent** invalid dates at the source rather than reject them afterwards (Nielsen heuristic 5 — error prevention).
- **Options considered:** A. three synced dropdowns + validation backstop (chosen); B. hybrid — dropdowns for month/year plus a calendar picker for the day; C. keep the native `<input type="date">` with validation + a format hint.
- **Excluded alternative:** Removing validation and trusting the dropdowns alone — rejected: state can be assigned outside the UI, and keeping one validation function as the single source of truth is safer (defence in depth).
- **Rationale:** eliminates the invalid-date class of input rather than catching it; preserves the stored `YYYY-MM-DD` format, so the dashboard, totals and existing data are unaffected (existing storage tests stay green).
- **Consequences:** Now — extra markup plus a small days-in-month helper; 3 months — no malformed dates reach storage; 1 year — one clear input convention, easy to reason about. Reversible at moderate cost (revert to a native field).
- **Reversibility:** Moderate cost
- **Review trigger:** if a date-range picker or bulk entry is later introduced, revisit.
- **Traces:** derives_from: [REQ-001] | impacts: [TASK-001, DES-002, DES-004] | supersedes: []
