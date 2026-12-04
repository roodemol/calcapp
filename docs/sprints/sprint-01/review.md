---
gse:
  type: review
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [TASK-001, TASK-002, TASK-004, TASK-008]
    implements: [REQ-001, REQ-002, REQ-004, REQ-101, DES-001, DES-002, DES-003, DES-004]
    decided_by: [DEC-004, DEC-005, DEC-006, DEC-007, DEC-008]
  status: reviewed
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Review — Sprint 1 · TST-Specifications pass (`[TST-SPEC]`)

> Scope: the 25 TST specifications in `test-strategy.md` (TST-001..030), cross-checked against
> `reqs.md`, `design.md`, `preview.md` and `.gse/decisions.md`. Trigger: TST count ≥ 20 (spec
> §6.5). Executable tests are written during PRODUCE (`atdd`), so "not yet implemented" is
> expected and is not a finding. _(Reviewer: `test-strategist`.)_

## Verdict

**0 HIGH · 6 MEDIUM · 6 LOW — PRODUCE is not blocked.**

No vacuous tests and no must-REQ coverage gap were found: REQ-001 and REQ-002 (`must`) are each
covered, REQ-004 and REQ-101 (`should`) exceed 80%. The findings concern scenario exactness,
trace coherence and boundary completeness rather than missing coverage.

## Findings

### MEDIUM

- **RVW-001 [TST-SPEC] — TST-011 tests a condition absent from its source AC.** REQ-002 AC2 says
  "a message and an empty list"; TST-011 additionally requires "No expenses yet" is **not** shown
  and the total is `—` (from `preview.md` UX-001, not the AC). The AC and the spec disagree.
  *Fix:* amend REQ-002 AC2 to state the distinct error-empty state (+ "Try again"), citing UX-001.
- **RVW-002 [TST-SPEC] — TST-005 fixes "corrupt JSON → `{ok:true, expenses:[]}`",** conflicting
  with the DES-001 invariant "must not write when `readExpenses()` reports failure (no overwrite
  of unreadable data)" and recorded in no DEC. *Fix:* decide and record the semantics.
- **RVW-003 [TST-SPEC] — test-strategy frontmatter incomplete after DEC-008** (`implements`
  missing REQ-101; `decided_by` missing DEC-008; `derives_from` missing TASK-008). *Fix:* add the
  links.
- **RVW-004 [TST-SPEC] — Stale note** claims the passes were skipped because "TST count < 20"
  while the artefact documents 25 TSTs. *Fix:* correct the note; record this pass.
- **RVW-005 [TST-SPEC] — Non-canonical `UX-NNN` ids** in TST-011/018/019/020 `Verifies:` fields;
  those ids live only in `preview.md`, which the strategy did not trace. *Fix:* use canonical ids
  (`DES-003` + `preview.md §UX Notes`) and trace preview.md.
- **RVW-006 [TST-SPEC] — design.md not updated for DEC-008** — the storage invariant names only
  the add flow, but TST-025 verifies the delete write path. *Fix:* extend the invariant; add
  DEC-008 to the design frontmatter.

### LOW

- **RVW-007 [TST-SPEC]** — TST-004's Given is not runnable; "returns a ValidationResult" is a
  compile-time claim. *Fix:* enumerate concrete inputs; assert exact results.
- **RVW-008 [TST-SPEC]** — TST-014's "force an invalid composed date" is unreachable through the
  synced-dropdown UI and duplicates TST-022. *Fix:* specify the injection mechanism or drop it.
- **RVW-009 [TST-SPEC]** — No TST verifies the "trimmed date" invariant (DEC-005); TST-022 assumes
  an unset date while preview UX-007 leaves the default open. *Fix:* add a trim assertion; resolve
  UX-007.
- **RVW-010 [TST-SPEC]** — TST-023/TST-024 carry no `Implements:` REQ trace (amount rule is
  design-only). *Fix:* label them explicit regression guards of the existing suite.
- **RVW-011 [TST-SPEC]** — TST-020..028 violate the stated 020..029 = E2E convention (E2E is
  empty). *Fix:* renumber or drop the range convention; E2E column reads "—".
- **RVW-012 [TST-SPEC]** — reqs.md inline `tested_by (—)` for REQ-001 and REQ-004 contradicts its
  own Traceability Matrix. *Fix:* update the inline lists.

## Resolution log

_Updated as findings are actioned (this pass is non-blocking; MEDIUM/LOW are warnings)._

| Finding | Severity | Resolution |
|---------|----------|------------|
| RVW-001 | MEDIUM | REQ-002 AC2 amended to the distinct error-empty state + "Try again" (cites UX-001) |
| RVW-002 | MEDIUM | Unreadable data → `{ ok: false }` (never overwritten) — **DEC-009**; TST-005 + DES-001 updated |
| RVW-003 | MEDIUM | test-strategy frontmatter updated (REQ-101, DEC-008, TASK-008, preview.md) |
| RVW-004 | MEDIUM | Notes corrected; this pass recorded |
| RVW-005 | MEDIUM | `UX-NNN` replaced by canonical refs |
| RVW-006 | MEDIUM | design.md storage invariant extended to the delete path; DEC-008 added |
| RVW-007 | LOW | TST-004 concretised with runnable inputs |
| RVW-008 | LOW | TST-014 clarified (injection mechanism) |
| RVW-009 | LOW | Trim assertion added to TST-003; UX-007 flagged for PRODUCE |
| RVW-010 | LOW | TST-023/024 marked as regression guards |
| RVW-011 | LOW | Convention note updated; E2E column "—" |
| RVW-012 | LOW | reqs.md inline `tested_by` updated |

## Hooks for downstream activities

- **PRODUCE** is not blocked. Before writing the TST-011, TST-005 and TST-004 executables,
  resolve RVW-001, RVW-002 and RVW-007 respectively (they change what the test should assert).
- **REQS** — action RVW-001 (AC2) and RVW-012 (inline traces). *(Done.)*
- **DESIGN** — action RVW-006 (delete-path invariant). *(Done.)*

---

# Review — Sprint 1 · Standard multi-perspective pass

> Scope: the four produced tasks (TASK-001, TASK-002, TASK-004, TASK-008) on
> `gse/sprint-01/test/scale` vs base `main` (`2206102`). Six independent, read-only reviewers
> (code, security, requirements, design, tests, UX) + the devil's advocate pass. Findings merged
> and deduplicated; IDs continue after the `[TST-SPEC]` pass.
> **Review execution: isolated** (read-only sub-agents).

## Verdict

**0 HIGH · 8 MEDIUM · 21 LOW.** No security, crash or data-loss defect. The two genuine
functional gaps are the **year→day sync** (found independently by three reviewers) and the
**unlinked validation message** (a preview promise only half-delivered). The rest are
test-coverage gaps (declared TSTs not written; acceptance sub-clauses unasserted) and polish.

> **Caveat (reconciled):** the reviewers read the *branch worktree*, whose copies of the sprint
> **documents** predate this session's artefact edits (the documents live uncommitted in the main
> folder). Two findings raised on that basis — "REQ-101 undefined" and "REQ-002 AC2 not amended" —
> are **not defects** (REQ-101 and the AC2 amendment exist in `reqs.md`); they are folded into
> RVW-020 (the artefacts are not on the branch).

## MEDIUM findings

- **RVW-013 [MEDIUM] — Changing the year does not re-sync the day** (TASK-001). Pick Year 2024 /
  February / Day 29, then change the year to 2026: the day list rebuilds to 1–28 but the control
  still holds `day='29'` (renders blank) and composes `2026-02-29`. The validation backstop catches
  it on submit (no bad data stored), but DES-004's "impossible dates cannot be chosen" is only
  delivered by the backstop, not the prevention mechanism. *Fix:* reset/clamp the day on **year**
  change too (mirror the month handler); add a leap-day→non-leap-year test.
  *(confirmed by code-reviewer, ux-advocate, architect)*
- **RVW-014 [MEDIUM] — Validation message is not programmatically tied to its field** (TASK-001).
  The message has `role="alert"` and the control gets `aria-invalid`, but nothing links them
  (`aria-describedby`/`aria-errormessage`), and there is no non-colour cue. preview §UX Notes
  UX-002 was marked "folded into PRODUCE" — only half landed. *Fix:* stable id + `aria-describedby`
  on the offending control; add a "⚠"/prefix cue. *(ux-advocate)*
- **RVW-015 [MEDIUM] — TST-026 declared but not implemented** (REQ-001 AC1). No test asserts the
  add-flow → dashboard-total join ("counts toward that month's total"). *Fix:* extend the add-flow
  test to assert the row and the total. *(test-strategist, requirements-analyst)*
- **RVW-016 [MEDIUM] — TST-030 (policy) declared but not implemented** (REQ-101). No test reads
  source imports, so the strategy's 5% policy slice is 0%. *Fix:* add a small static-analysis test
  (`src/expense.ts` imports neither `react` nor `storage.ts`). *(test-strategist, requirements-analyst)*
- **RVW-017 [MEDIUM] — TST-014 declared but not implemented** (REQ-001 AC2). *Fix:* implement the
  backstop path, or retire TST-014 with a recorded decision (TST-022 + TST-003 already cover AC2).
  *(test-strategist, requirements-analyst)*
- **RVW-018 [MEDIUM] — REQ-002 AC2 sub-clauses unasserted** (TASK-002). TST-011 checks the alert
  and the absence of "No expenses yet" but not the `Total: —`, the empty list, or the **Try again**
  control. *Fix:* extend TST-011. *(requirements-analyst)*
- **RVW-019 [MEDIUM] — REQ-002 AC3 list-consistency unasserted** (TASK-002). TST-025 asserts only
  the alert; it never checks the row is still listed / storage unchanged (the DEC-008 invariant).
  *Fix:* extend TST-025. *(requirements-analyst, test-strategist)*
- **RVW-020 [MEDIUM] — Sprint artefacts are not on the branch** (process). The branch carries the
  code but a pre-sprint snapshot of `reqs.md`/`test-strategy.md`/`backlog.yaml`; the approved
  artefacts (REQ-101, REQ-002 AC3, DEC-008/009, 25 TSTs) live uncommitted in the main folder.
  *Fix:* reconcile before DELIVER — ensure the merge carries the approved artefacts and does not
  revert them. *(requirements-analyst; root cause of the stale-artefact false positives)*

## LOW findings

- **RVW-021** Test assertions omit clauses named in their own scenario: TST-010 ("did not navigate"),
  TST-018 (tab order year→month→day), TST-027 (literal total), TST-028 ("total updates").
- **RVW-022** Form tests hard-code year `2026`; ExpenseForm derives the year list from the real
  clock, so tests pass only while the current year ∈ [2026, 2031]. Freeze the clock or derive the year.
- **RVW-023** Coverage gaps: Home's "Try again" re-read, and the non-string `date` branch of the trim guard.
- **RVW-024** TST-023/TST-024 behaviour exists but carries no TST marker (declare↔implement mapping).
- **RVW-025** `design.md` interface contract for `expense.ts` omits the new `daysInMonth` / `composeDate` exports. *(architect)*
- **RVW-026** `design.md` frontmatter and `reqs.md` traceability matrix are stale (missing REQ-101/TASK-008/DES links). *(architect, requirements-analyst)*
- **RVW-027** REQ-002 inline `tested_by` omits TST-005 (list vs matrix disagree). *(requirements-analyst)*
- **RVW-028** `ErrorScreen` sets `document.title` and never restores it; the nav has no `aria-current`. *(code-reviewer, ux-advocate)*
- **RVW-029** The dashboard delete-warning is not focused, unlike the add-flow warning (inconsistent a11y). *(code-reviewer, ux-advocate)*
- **RVW-030** Failure-message wording/punctuation drifts across four messages. *(ux-advocate)*
- **RVW-031** Error alerts have no visual treatment (preview showed a "⚠" cue); relates to UX-006. *(ux-advocate)*
- **RVW-032** Empty dropdown options are labelled only "—". *(ux-advocate)*
- **RVW-033** `validateExpense`'s parameter type hides that null/undefined are accepted (works only via a cast). *(code-reviewer)*
- **RVW-034** `isStoredExpense` comment claims it mirrors `validateExpense`, but its date rule is weaker. *(code-reviewer)*
- **RVW-035** `currentMonth()` is duplicated between `Home.tsx` and the scale test (self-referential oracle). *(code-reviewer)*
- **RVW-036** The two `catch {}` blocks in `storage.ts` discard the underlying error (dev diagnostics). *(code-reviewer)*
- **RVW-037** Home recomputes the total/sort every render and renders all rows (growth note only — fine at 1,000). *(code-reviewer)*
- **RVW-038** Year dropdown range (current−5 … current) is bounded and undocumented; no future years. *(architect)*
- **RVW-039** `loadExpenses()` now has no production caller (kept for backward-compatible tests). *(architect)*
- **RVW-040** `daysInMonth()` inherits `Date`'s 0–99 → 1900+ mapping (unreachable via the UI). *(architect)*
- **RVW-041** REQ-101 AC3 ("generous budget") is non-measurable as written. *(requirements-analyst)*

## Regression scan

**No `[REGRESSION]` findings** — sprint 1 is the first sprint; no prior test report exists.

## AI Integrity Findings (Devil's Advocate)

_(appended when the pass completes — `DA execution: isolated`)_

## AI Integrity Findings (Devil's Advocate)

> `DA execution: isolated` · 0 HIGH · 2 MEDIUM · 3 LOW. No hallucinated library/API/version
> claims; `new Date(year, month, 0)` verified correct; error messages match their real conditions.

- **RVW-042 [MEDIUM] [AI-INTEGRITY] — design.md safety claim contradicted by the code.** LOW-1
  says a stored row "is never silently dropped"; `isStoredExpense` + `.filter()` *do* drop
  non-positive/malformed rows, and both write paths then persist the reduced list — so such a row
  is lost on the next add/delete. The code matches DEC-009; the **artefact** over-promises.
  *Action:* reword LOW-1 to match DEC-009 (bad rows dropped by design), or change the read to keep
  malformed rows opaquely. *(TASK-002)*
- **RVW-043 [MEDIUM] [AI-INTEGRITY] — the delete write path has no read-before-write.** `Home`
  writes a list captured at mount; a concurrent tab's add is silently lost. Inconsistent with the
  add path's own rule (DEC-004/009). *Action:* re-read inside `handleDelete` before writing, or
  record multi-tab concurrency as explicitly out of scope (DEC-). *(TASK-002)*
- **RVW-044 [LOW] [AI-INTEGRITY]** — `crypto.randomUUID()` runs outside the new try/catch
  (secure-context failure loses the form). Same as the pooled TASK-003/REQ-003.
- **RVW-045 [LOW] [AI-INTEGRITY]** — the preview drew the nav on the error screen; the implementation
  renders it bare (router `errorElement` replaces the layout). Cosmetic; preview is disposable.
- **RVW-046 [LOW] [AI-INTEGRITY]** — TST-027's total is a self-oracle (built from the production
  helpers under test). Sharper framing of RVW-021/RVW-035.

## Verdict (final)

**0 HIGH · 10 MEDIUM · 25 LOW.** No security, crash or corruption defect; the code is sound and
well-built. Two integrity gaps stand out: **RVW-043** (a real multi-tab data-loss path, against the
sprint's own rule) and **RVW-013** (the year→day sync). Per the P16 contract, at least one of the
AI-INTEGRITY findings must be dispositioned before the sprint's findings close.

## Resolution log (standard pass)

| Finding | Severity | Resolution |
|---------|----------|------------|
| RVW-013 | MEDIUM | ✅ **Fixed** (`0b56164`) — the day is re-synced on year change; TST-013 regression added |
| RVW-043 | MEDIUM | ✅ **Fixed** (commit `fix: read before writing on delete`) — delete re-reads storage; TST-025 regression added |
| RVW-014 | MEDIUM | ✅ **Fixed** (commit `fix: tie the validation message to its field`) — `aria-describedby` + id + ⚠ cue; TST-018 association test added |
| RVW-015 | MEDIUM | ✅ **Fixed** (commit `test: add the missing checks …`) — TST-026 written (add → monthly total) |
| RVW-016 | MEDIUM | ✅ **Fixed** — TST-030 written (policy: domain stays framework-free) |
| RVW-017 | MEDIUM | ✅ **Fixed** — TST-014 written (date backstop announced + blocked) |
| RVW-018 | MEDIUM | ✅ **Fixed** (commit `test: assert the full read-failure state`) — TST-011 now checks alert + no "No expenses yet" + `Total: —` + empty list + Try again |
| RVW-019 | MEDIUM | ✅ **Fixed** (commit `test: assert the failed-delete invariants`) — TST-025 now checks the row stays listed and storage is unchanged |
| RVW-042 | MEDIUM | ✅ **Fixed** (commit `docs: correct the read-guard claim`) — design.md storage invariant + LOW-1 now state that malformed rows are dropped by design (matches DEC-009); unreadable data is protected separately |
| RVW-020 | MEDIUM | ✅ **Fixed** (commit `docs: bring the sprint artefacts onto the branch`) — reqs.md / test-strategy.md / design.md / decisions.md / review.md / test-reports + GSE-One state are now on the branch tip, so DELIVER carries them |
| RVW-021 | LOW | ✅ Fixed (commit `test: strengthen the six LOW test findings`) — TST-010/018/027/028 now assert the clauses they name |
| RVW-022 | LOW | ✅ Fixed — clock frozen in `tests/setup.ts`; date-derived tests are deterministic |
| RVW-023 | LOW | ✅ Fixed — TST-011 exercises "Try again"; TST-004 adds a non-string date case |
| RVW-024 | LOW | ✅ Fixed — TST-023 / TST-024 markers added |
| RVW-041 | LOW | ✅ Fixed — REQ-101 AC3 made measurable (under 1 s, informational) |
| RVW-046 | LOW | ✅ Fixed — TST-027 asserts a literal total (1500.00 €), not the helpers |
| RVW-025 | LOW | ✅ Fixed — design.md expense.ts contract lists `daysInMonth` / `composeDate` |
| RVW-026 | LOW | ✅ Fixed — design.md frontmatter adds TASK-008 / REQ-101 |
| RVW-027 | LOW | ✅ Fixed — REQ-002 inline `tested_by` adds TST-005 |
| RVW-038 | LOW | ✅ Fixed — design.md DES-004 documents the Year dropdown range |
| RVW-039 | LOW | ✅ Fixed — `loadExpenses()` marked backward-compat (prefer `readExpenses()`) |
| RVW-045 | LOW | ✅ Fixed — design.md DES-003 records the nav-less error screen as accepted |
| RVW-028 | LOW | ✅ Fixed (commit `feat: consistent, styled, accessible failure messages`) — `useDocumentTitle` per screen; nav uses `NavLink` (`aria-current`) |
| RVW-029 | LOW | ✅ Fixed — `AlertMessage` moves focus to the warning on both the add flow and the dashboard |
| RVW-030 | LOW | ✅ Fixed — one shared message template in `src/messages.ts` |
| RVW-031 | LOW | ✅ Fixed — shared `.alert` styling (border + ⚠ cue, contrast ≥ 4.5:1) |
| RVW-032 | LOW | ✅ Fixed — empty dropdown options labelled "Select year / month / day" |
| RVW-033 | LOW | ✅ Fixed (commit `refactor: clarify validateExpense input…`) — parameter typed `Partial<ExpenseInput> \| null \| undefined`; cast removed |
| RVW-034 | LOW | ✅ Fixed — read-guard comment now states the deliberate, more lenient date check |
| RVW-035 | LOW | ✅ Fixed — `currentMonth()` extracted to `src/money.ts` (one definition) |
| RVW-036 | LOW | ✅ Fixed — the storage `catch` blocks log the underlying error in dev only |
| RVW-040 | LOW | ✅ Fixed (commit `fix: compute daysInMonth arithmetically`) — arithmetic leap rule, no `Date` remapping; TST-021 boundary test added |
| RVW-037 | LOW | ✅ Fixed (commit `fix: generate expense ids…; memoise Home`) — derived values memoised |
| RVW-044 | LOW | ✅ Fixed (same commit) — `generateId()` falls back without a secure context; also delivers REQ-003/TASK-003 |
| RVW-014 | MEDIUM | **Open** — link validation message to field |
| RVW-015 | MEDIUM | **Open** — implement TST-026 |
| RVW-016 | MEDIUM | **Open** — implement TST-030 |
| RVW-017 | MEDIUM | **Open** — implement/retire TST-014 |
| RVW-018 | MEDIUM | **Open** — extend TST-011 |
| RVW-019 | MEDIUM | **Open** — extend TST-025 |
| RVW-020 | MEDIUM | **Open** — reconcile branch artefacts before DELIVER |

