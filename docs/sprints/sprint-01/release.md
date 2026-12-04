---
gse:
  type: release
  sprint: 1
  branch: main
  traces:
    implements: [TASK-001, TASK-002, TASK-004, TASK-008]
  status: approved
  version: "0.2.0"
  tag: "v0.2"
  commit: "bff43ae"
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Release Notes — v0.2

## Overview

Sprint 1 hardened CalcApp's two riskiest boundaries — **input** (the expense date) and
**persistence** (browser storage) — and removed dead ends (a bad link now lands on a friendly
screen). Delivered test-first, reviewed by six perspectives plus a devil's-advocate pass, and
verified with **95 checks**.

## What's New

### Features

- **Synced date dropdowns** — the expense date is entered with three linked dropdowns
  (year / month / day); the day list adapts to the chosen month and year, so an impossible date
  (e.g. 31 February) cannot be chosen. (TASK-001, REQ-001)
- **Browser-storage guard** — read, add-write and delete-write failures are handled: a failed
  save keeps the expense on screen with a warning, and unreadable data is never overwritten.
  (TASK-002, REQ-002)
- **Friendly error screen** — unknown paths and render errors show a friendly page with a link
  home, instead of a blank screen. (TASK-004, REQ-004)
- **Scale coverage** — the app is verified to stay correct with 1,000+ expenses. (TASK-008, REQ-101)

### Improvements

- Accessible failure messages: `role="alert"`, `aria-describedby` tying the message to its
  field, focus moved to the warning, a non-colour "⚠" cue, and one consistent wording template.
- `crypto.randomUUID()` is wrapped in a `generateId()` helper with a fallback, so adding an
  expense works even without a secure context.

### Bug Fixes

- **Year→day sync** — changing the year after picking 29 February no longer leaves a phantom
  date (previously: a confusing "invalid date" for a date the user believed they had set).
- **Delete read-before-write** — deleting no longer overwrites an expense another tab added
  (which silently lost it).
- **`daysInMonth`** — computed arithmetically, so small years are no longer remapped by `Date`.

## Breaking Changes

None.

## Quality Summary

| Metric | Value |
|----------------------|-----------|
| Test coverage | 98.1 % statements · 94.9 % branch |
| Tests passed | 95 / 95 |
| Review findings open | 0 (46 raised, 46 resolved) |
| Health score | 8.2 / 10 |
| Security findings | 0 HIGH/MEDIUM · 1 LOW (non-secure-context ids — now fixed) |

## Known Issues

| Issue | Severity | Workaround |
|-------------------------------|----------|-------------------------|
| No durable backup beyond browser storage | Low | Not a defect — captured as pooled TASK-007 |
| No Content-Security-Policy | Low | Local personal app; revisit at deploy (design LOW-4) |

## Dependencies

| Dependency | Version | Change |
|----------------------|----------|--------------------------|
| (none) | — | No new runtime dependency this sprint |

## Installation / Upgrade

```bash
npm ci
npm run build
npm start   # serves dist/ on $PORT (default 3000)
```

## Contributors

- Gilles (product owner) + GSE-One (agent)

## Sprint History

| Sprint | Goal | Items Completed |
|--------|-------------------------------|-----------------|
| 1 | v0.1 polish — harden input and error handling | 4 tasks (TASK-001/002/004/008) · 6 points |

## Notes

Delivered as a `--no-ff` sprint merge into `main` (`bff43ae`), tagged **`v0.2`**. Backup tags
`gse-backup/sprint-01-*` retained for rollback (30 days).
