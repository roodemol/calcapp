---
gse:
  type: compound
  sprint: 1
  branch: main
  traces:
    derives_from: [RVW-013, RVW-020, RVW-043]
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Capitalization — Sprint 1

## Axe 1: Project Capitalization

### What Went Well

| Item | Impact | Reusable? |
|------|--------|-----------|
| Test-first (`atdd`) on all four tasks | The RED steps exposed real gaps (TST-026/030/014) and drove the later fix loop | Yes |
| The read-before-write storage guard | A genuinely sound data-safety invariant, applied consistently to read, add-write and delete-write | Yes |
| A demanding review (6 perspectives + devil's advocate) | Found two real defects (**RVW-013**, **RVW-043**) and a false documentation claim (**RVW-042**) that a lighter process would miss | Yes |
| Small shared modules (`messages.ts`, `AlertMessage`, `useDocumentTitle`) | Removed copy drift; one place to change | Yes |

### What Could Be Improved

| Item | Root Cause | Action |
|------|-----------|--------|
| The work-space setup split state from code | GSE-One state lives in the main folder; task code lived in `.worktrees/*` | Prefer `branch-only` next sprint (keeps state + code together) |
| Reviewers read **stale artefacts** | Docs were uncommitted in the main folder while the branches were cut earlier | Commit the records at each activity boundary |
| Branch history ended **stacked / untidy** | Branches were cut from `main`, and `gse/sprint-01/integration` was never used | Branch from `main` per `AGENTS.md`; drop the unused integration branch |

### Patterns Discovered

1. **Read-before-write guard** — re-read storage before any write, and report failure as a *result* rather than throwing. Prevents overwriting data you could not read. Apply at every persistence boundary.
2. **Result-type boundary** — `{ ok: true; … } | { ok: false }` at I/O edges; callers cannot mistake "failure" for "empty".
3. **One shared copy module** — a single template for user-facing messages removes wording drift by construction.
4. **Arithmetic over `Date`** for pure date maths — avoids `Date`'s hidden quirks (the 0–99 → 1900+ remap).
5. **"Behaviour already exists" → keep the test** — when a new test written from a criterion passes immediately, keep it as a regression guard; never weaken it to force a RED.

### Best Practices Confirmed

1. **Verify claims independently** — the cookie-size claim was checked against MDN (P15), and the `new Date(...)` behaviour was scrutinised by the devil's advocate.
2. **Lock every fix with a regression test** — RVW-013, RVW-040, RVW-043 and RVW-044 each gained a test so they cannot silently return.
3. **Document deliberate deviations** — DEC-007/008/009 recorded each scope/behaviour change with rationale.

### Technical Debt

| Debt item | Impact | Remediation |
|-----------|--------|-------------|
| The fix pass ran **inline**, not via `/gse:fix` | Task statuses lagged; the FIX activity wasn't formally recorded | Use `/gse:fix` next sprint |
| No durable backup beyond browser storage | REQ-002 warns but is not a backup | Pooled **TASK-007** |
| No Content-Security-Policy | Negligible for a local app | Revisit at deploy (design LOW-4) |

### Learning Notes Generated

| Note | Topic | Trigger |
|------|-------|---------|
| _(see Axe 3)_ | | |

## Axe 2: Methodology Capitalization

### Observations Gathered

| Observation | Source | Theme | Severity |
|-------------|--------|-------|----------|
| The **worktree strategy split GSE-One state (main folder) from task code (worktrees)**: it broke coverage (`.worktrees` excluded), made reviewers read **stale documents** (→ RVW-020), produced **stacked branches**, and triggered **guardrail false-positives** at commit time. | conversation; RVW-020; RVW-022 | workspace-split | **HIGH** |
| **`protect_main` guardrail ergonomics:** (a) it blocked a legitimate *record-only* commit because `docs/tracking.md` is not on the allow-list; (b) it **mis-detected the branch** when a commit ran via `git -C`/`cd` instead of the harness working directory. | conversation (guardrail errors) | guardrail-ergonomics | MEDIUM |
| Branches were cut from **`main`**, not from `gse/sprint-01/integration`; the integration branch was **never used** and had to be retired at delivery. | git history; plan.yaml | branch-model | MEDIUM |
| The **TST-spec review trigger** (TST count ≥ 20) was **not re-checked** after tests were added mid-activity; the agent self-corrected (14 → 25). | conversation | review-freshness | LOW |
| Many sequential Gates; the user repeatedly chose **Discuss** and twice **declined/reframed a proposal** — the P16 counters stayed at 0 (no complaisance). | status.yaml; conversation | engagement | LOW |

### Themes (Consolidated)

| Theme | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------|---------------------|-----------------|----------------------|----------------------|
| **workspace-split** | History-free YAML state; per-task isolation | Coverage breakage, stale artefacts, guardrail confusion, stacked branches | A mode that keeps state *and* code in one place for single-agent work | Prefer `git.strategy: branch-only` for solo/single-agent projects; or teach GSE-One to keep state inside the worktree |
| **guardrail-ergonomics** | The guard genuinely protects `main` | False positives (branch detection by cwd; `docs/**` not allow-listed) | Robust branch detection; broader record-only allow-list | Detect the branch from the repo (not cwd); add `docs/**` (or at least `docs/*.md`) to the record-only exceptions |
| **branch-model** | Clear P12 intent (features → integration → main) | The integration branch is unused; branches stack | A from-integration default that matches real practice | Branch features from the integration branch, or drop integration when the project commits to `main` |
| **review-freshness** | Auto-triggered passes | Stale trigger evaluation when counts change | Re-evaluate triggers when counts change | Re-check the TST-spec trigger after any TST addition |
| **engagement** | The user pushed back; no rubber-stamping | — | — | *(none — healthy)* |

### Closure Gate Outcome

- **Observations collected:** 5
- **Themes identified:** 4
- **Route chosen:** **local export** (option 1)
- **References:**
  - `methodology-feedback.md`: **produced**
  - `compound-tickets-draft.yaml`: not produced

> **Coach (Axe 2 feed):** `workflow_observations[]` held **21 raw entries** (3 per workflow axis × 7 axes) from this sprint — condensed into 7 per-axis summary entries in Step 2.7.
> **Workflow ledger:** 21 raw observations from 7 axes condensed into 7 summary entries for cross-sprint trend analysis.

## Axe 3: Competency Capitalization

_User profile: `it_expertise: beginner`, `decision_involvement: collaborative`, learning goal = "the GSE-One method"._

### Learning Notes Updated / Created

| LRN- | Topic | Source (sprint evidence) | Note file |
|------|-------|--------------------------|-----------|
| LRN-001 | Result types at boundaries (`{ok:true} \| {ok:false}`) | RVW-043 / DES-001 storage guard | `docs/learning/result-types.md` |
| LRN-002 | Why `new Date(y, m, 0)` is a trap (years 0–99 → 1900+) | RVW-040 | `docs/learning/date-arithmetic.md` |

### Competency Map Updates

| Area | Before | After | Evidence |
|------|--------|-------|----------|
| Reading a Git diff / branch model | novice | developing | walked through stacked branches, worktrees, merges |
| Test-first reasoning | novice | developing | reviewed RED/GREEN steps, approved test sets |
| Supervising the agent (Gate discipline) | novice | **demonstrated** | repeatedly chose Discuss; refused then reframed RVW-044 — genuine supervision, not approval |

### Proactive LEARN Proposals

1. **Git branching & worktrees** — the sprint surfaced real friction here; a short note would help next sprint. *(Offer at next activity start; 5-option preamble.)*
2. **Result types vs exceptions** — the storage-guard pattern is broadly useful.

## Integration Outcomes

*Populated by `/gse:integrate` — runs after COMPOUND. Empty until integration runs.*

## Summary

### Key Metrics

| Metric | Value |
|--------|-------|
| Items completed | 4 (TASK-001/002/004/008) |
| Complexity consumed | 6 / 6 points |
| Review findings resolved | 46 / 46 |
| Learning notes generated | 2 (proposed) |
| Health score delta | 0.0 → 8.2 |

### Top 3 Takeaways

1. **The work-space split was the sprint's biggest process lesson** — the worktree strategy separated GSE-One's state from the task code, causing stale artefacts, coverage noise and guardrail false-positives. Prefer `branch-only` next sprint.
2. **Test-first + a demanding review earned their cost** — they found two genuine defects (RVW-013, RVW-043) and a false safety claim (RVW-042) that a lighter process would have let through.
3. **Lock every fix with a regression test, and keep records committed** at each activity boundary so artefacts and code never drift apart.
