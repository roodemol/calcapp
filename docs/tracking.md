# Tracking sheet — days 3 to 6 (CalcApp, then your mini-project, under GSE-One)

*Content licensed CC BY 4.0.*

The sheets of days 3 to 6 ask you to note your decisions "in the tracking sheet". This is that sheet.
Copy it into your CalcApp at the start of the exercise « Discover GSE-One on Your CalcApp » — its GSE-One install commands (hd06) do it for you, on the
branch `chore/gse-one`, before the install commit. It is committed with the rest of your work.

**You do not edit it by hand.** After each Gate, tell opencode in one sentence what you answered to the 3 questions and what you chose, and ask it to note it here, in the table of the exercise.

*Or ask opencode*, for example: "In docs/tracking.md, table of the exercise « Discover GSE-One on your CalcApp », row Mode: GSE-One proposed Full; I understood it; if it is wrong I lose some time on extra steps; I would have chosen the same. My choice: Full."

**Why this sheet.** GSE-One already writes each Gate decision in its own journal (`.gse/decisions.md`: the options, the choice, the agent's rationale). It does not keep your own reading — whether you understood, what you would lose, what you would have chosen. This sheet keeps it: it shows that you supervised the agent rather than approved it; the trainer reads it; it feeds the debriefs, the day-6 audit and the « GSE moment » of your demo.
The trainer reads it in your GitHub repository (it is public: write no key, no password, no client data).

The copy command alone, if you need it again (the same in Windows (WSL), Ubuntu and macOS):

```bash
cp ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md ~/ai4se/calcapp/docs/tracking.md
```

*Or ask opencode:* "Copy ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md to docs/tracking.md in this project; do not change it."

## The 3-question grid (at every Gate)

A Gate is a point where GSE-One stops and asks you to decide. Before you answer, ask yourself:

1. Do I understand what is proposed?
2. What do I lose if it is wrong?
3. Would I have chosen differently?

Rule of the course: **at least one change or one refusal per activity**. A Gate you always accept is not a Gate.

## Day 3 afternoon

### Exercise — Discover GSE-One on your CalcApp

| Gate | What GSE-One proposed | My answers to the 3 questions | My choice |
|---|---|---|---|
| Mode | **Full** — the complete guided path (requirements → design → preview → tests → build → review → lessons). Assessed the project as moderately complex: a real app with automated tests, a CI pipeline and a Docker build. | Understood it after asking what would change between the modes; if it's wrong I lose time on extra steps; I would still have chosen Full. | **Full** |
| Commit straight on `main` (guardrail) | Save the GSE-One setup files directly. The project's own rule (`AGENTS.md`) and GSE-One's guardrail both say the main line must only receive finished work, so a direct commit to `main` is blocked. | Understood it — the guardrail was clear; if it's wrong, unfinished work could reach the main line; I would still choose branch-then-merge (I first asked to commit on main, then changed my mind). | **Branch, then merge** — refused the direct commit; saved the setup on `chore/gse-init` and merged it into `main`. |

### Exercise — Plan the sprint

| Gate | What GSE-One proposed | My answers to the 3 questions | My change (split, reorder or remove a task) |
|---|---|---|---|
| Sprint plan | GSE-One proposed 6 tasks for 10 of 10 points (goal: v0.1 polish) | **1. Do I understand what is proposed?** Yes — the 10 review findings became 6 tasks worth the full 10-point budget. **2. What do I lose if it is wrong?** The three deferred fixes (safe id, test-strengthening, measurable NFR) wait in the pool; a sprint is one day, so the cost is time, not correctness. **3. Would I have chosen differently?** Yes, and I did: I kept 3 tasks and returned the other 3 to the pool. | Kept 3 tasks (TASK-001 dates, TASK-002 storage guard, TASK-004 error screen = 5 points); returned TASK-003, TASK-005, TASK-006 to the pool |

Tasks in `.gse/plan.yaml`: TASK-001, TASK-002, TASK-004 — complexity points: 5

### Exercise — Requirements and design

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-reqs` | 3 functional REQs, each with Given/When/Then criteria — REQ-001 date validated and trimmed, REQ-002 a failed save never loses the expense, REQ-004 a friendly screen for unknown paths and render errors | **1. Understood?** Yes — each REQ traces to a review finding and has a testable criterion. **2. What do I lose if it is wrong?** The agent would build the wrong behaviour; caught at review/demo, bounded because the criteria are testable. **3. Would I have chosen differently?** Yes — I kept only these 3 REQs and moved REQ-003 and REQ-005 (with their tasks) to the pool. |
| My measurable non-functional requirement | None in the sprint — the draft REQ-005 (reliability) went back to the pool with TASK-006 | **Suggestion:** "the dashboard lists 1,000 expenses in under 200 ms" — measurable and testable. Not yet in `reqs.md`: bring TASK-006 back to make it part of this sprint. |
| `/gse-design` (Gate) | 3 design decisions — DES-001 storage-failure detection (read-before-write result type), DES-002 strict `YYYY-MM-DD` plus a calendar check, DES-003 error screen via the router `errorElement`; security pass clean (4 LOW, 2 folded in) | **1. Understood?** Yes, after asking each option's consequences now / in 3 months / in 1 year. **2. What do I lose if it is wrong?** Option 2 (change `loadExpenses()`) would break the round-trip tests and the read/write contract. **3. Would I have chosen differently?** No change here — I took the recommended option for DES-001/002/003. |
| `/gse-preview` | _(active activity — proposal not recorded yet)_ | _(to fill after the preview Gate)_ |

## Day 4 morning

### Exercise — Test strategy, production, review

My test strategy on paper (5 lines): levels, edge cases.

```text




```

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-tests` | | |
| `/gse-produce` (the failing acceptance test: is it my requirement?) | | |
| `/gse-review` | | |

**My reasoned refusal of a review finding** (at least one):

| Finding (RVW-…) | Severity | Why I refuse it |
|---|---|---|
| | | |

### Exercise — Measure your CalcApp

| Measure | Command | My result |
|---|---|---|
| Lint problems | `npm run lint` | **0 errors** — `src/` is clean. The 12 warnings `npm run lint` reports come only from *generated coverage files inside the task work-spaces* (`/.worktrees/**/coverage/*.js`), which eslint does not ignore — not from project code. |
| Coverage (statements) | `npm run test:coverage` | **98.1 %** statements · 94.9 % branch · 100 % functions |
| Source files missing from the coverage table | `npm run test:coverage` | `src/main.tsx` only (the app entry point — intentionally not exercised by tests) |
| Colour of the last CI run | GitHub, tab Actions | **green** ✅ — the 3 most recent runs all succeeded |
| `/gse-health` compared with my numbers | `/gse-health` | **8.2 / 10** overall — strong on tests/traceability/review; `git_hygiene` 5.8 (end-of-sprint branches + uncommitted main folder) |

Latest CI runs (`gh run list --limit 3`):

| Status | Title | Workflow | Branch | Event | ID | Elapsed | Age |
|---|---|---|---|---|---|---|---|
| ✅ | chore: pause session — checkpoint 2026-12-04-1105 | CI | main | push | 47313074712 | 57s | about 3 hours ago |
| ✅ | docs: set the sprint-plan answers cell to the exact wording (no ellipses) | CI | main | push | 47141645536 | 30s | about 22 hours ago |
| ✅ | chore: install GSE-One | CI | chore/gse-one | push | 47141645166 | 27s | about 22 hours ago |

## Day 4 afternoon

### Exercise — Full cycle and continuity

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-fix` (2 findings) | | |
| `/gse-deliver` — merge strategy (Gate) | | |
| `/gse-compound` | | |

**My own lesson** (also added in the capitalisation file):

```text

```

### Exercise — My project card

The card itself goes in `docs/project.md` of the mini-project. Here, only:

| Item | My answer |
|---|---|
| Mini-project repository address | |
| Trainer's verdict | green / reduce |
| What I reduced, if "reduce" | |

## Days 5 and 6 — your mini-project, short sprints

Copy this sheet once into your mini-project (in its folder, the same command with its own path):
`cp ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md "$PWD/docs/tracking.md"`. Note your Gate decisions there as on CalcApp.

### Your trainer's advice (one line per `gse-advisor` ticket, at each sprint opening)

| Sprint | Ticket (title) | My decision: accept / keep / decline | Why (one line) |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
