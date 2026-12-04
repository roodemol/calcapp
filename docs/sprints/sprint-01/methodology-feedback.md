---
gse:
  type: methodology-feedback
  sprint: 1
  created: "2026-12-04"
  status: exported
---

# Sprint 1 — Methodology Feedback

<!-- Target: docs/sprints/sprint-01/methodology-feedback.md -->
<!-- Created by /gse:compound Axe 2 (Step 2.4, option 1). -->

## Summary

Five methodology observations were collected this sprint and consolidated into four themes.
The headline theme is **workspace-split** (HIGH): the `worktree` git strategy separated
GSE-One's *state* (in the main folder) from the task *code* (in `.worktrees/*`), which caused
stale artefacts, coverage noise, guardrail false-positives and stacked branches. Route chosen:
**local export** (this document).

## Observations grouped by theme

### Theme 1: workspace-split

**Observation:** With `git.strategy: worktree`, GSE-One state (`.gse/`, `docs/sprints/`) is
maintained in the main checkout while each task's code lives in a `.worktrees/*` worktree. In a
single-agent session this split caused four concrete problems: (a) coverage reported **0 %** when
run inside a worktree (the config excludes `.worktrees/**`); (b) reviewers read **stale
documents** because artefact edits sat uncommitted in the main folder — a whole review finding
(**RVW-020**) was raised purely for this; (c) **stacked branches** (each task based on the
previous) made the delivery non-standard; (d) sync-copies of `src/`/`tests/` had to be manually
reconciled at delivery.

**Source:** RVW-020; RVW-022; conversation (delivery reconciliation); git history

**Proposed improvement:** For solo/single-agent projects, prefer `git.strategy: branch-only`
(state and code stay in one checkout). Alternatively, teach GSE-One to keep its state inside the
worktree it is working in, so code and records never diverge.

---

### Theme 2: guardrail-ergonomics

**Observation:** The `protect_main` guardrail produced two false-positives: (a) it blocked a
legitimate **record-only** commit because `docs/tracking.md` is not on its allow-list (only
`.gse/`, `docs/sprints/`, `docs/archive/`, `docs/learning/`, `docs/intent.md`,
`docs/dashboard.html`, `docs/health-history.yaml` are); (b) it **mis-detected the branch** when a
commit was run via `git -C <worktree>` or `cd <worktree> && git commit` — it evaluated the
harness working directory instead of the repository the commit actually targeted, blocking valid
commits on a feature branch.

**Source:** conversation (guardrail error messages); `.opencode/plugins` behaviour

**Proposed improvement:** (1) Detect the branch from the repository being committed to, not from
the process working directory. (2) Broaden the record-only allow-list to include the whole
`docs/**` tree (course artefacts such as `docs/tracking.md` are records, not code).

---

### Theme 3: branch-model

**Observation:** The plan created `gse/sprint-01/integration` (P12 — features merge into the
integration branch, then into `main`). In practice the feature branches were cut from `main`,
the integration branch was **never used**, and it fell behind `main` — so at delivery it had to
be retired, and the sprint landed as a single merged line rather than the method's intended flow.

**Source:** git history; `.gse/plan.yaml`

**Proposed improvement:** Either make feature branches genuinely start from the integration
branch and merge back into it, or adopt the project's own `AGENTS.md` convention (branches from
the main line) and drop the integration branch from the sprint template.

---

### Theme 4: review-freshness

**Observation:** The **TST-specifications review pass** auto-triggers when the sprint has ≥ 20
declared TSTs. Early in `/gse:tests` the count was 14 (below the threshold, so the pass was
correctly skipped), but tests were added later in the same activity — and the trigger was not
re-evaluated until a manual nudge. The agent self-corrected, but the trigger check should be
re-run whenever the count changes.

**Source:** conversation (`/gse:tests` activity)

**Proposed improvement:** Re-evaluate auto-trigger conditions (TST-spec count, quality-gap TSTs)
at activity *closure*, not only at first evaluation.

---

## Totals

- **Observations collected:** 5
- **Themes produced:** 4
- **Severity split:** 1 HIGH / 2 MEDIUM / 1 LOW *(plus 1 engagement observation — no action)*
- **Route chosen:** local export
- **Tickets proposed to upstream:** none (route = export only; cap `max_proposed_issues_per_sprint` = 3 would have prioritised Themes 1–3)

## Next steps

- Share this file by any channel (email, chat, manual issue) — it is standalone.
- Re-run `/gse:compound Axe 2` after a few sprints to see whether these themes repeat.
- If desired later, `/gse:integrate Axe 2` can turn any theme here into a ticket on
  `github.com/nicolasguelfi/gensem`.
