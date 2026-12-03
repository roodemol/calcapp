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
