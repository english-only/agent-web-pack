# Handoff — v2 build complete on branch `v2-build`

## What v2 delivers

The Agent Web Pack v2 (`v2-build`, 60 commits ahead of `master`, pushed to
`origin/v2-build`) is a curation-plus-bridges system for building websites well with AI coding
agents. It is **not merged to master** — merging is an owner decision.

Core architecture (unchanged, verified):
- Borrowed engines decide what to make: `taste-engine` (direction), Wensity trio
  (layout/type/copy), `form-ux-skill`, Addy Osmani's `seo`/`accessibility`/`performance`/
  `core-web-vitals`/`web-quality-audit`, `karpathy-guidelines` (code).
- Our guardrails decide whether the result holds: `visual-polish`, `fix-mobile-layout`,
  `wire-a-form`, `content-honesty` — plus standards, measurement, and the verify gate.

v2 additions:
- Asset system: 42 locked assets across 30 types (motion, sections, themes, fonts, charts,
  animation, state kit, a11y layouts, DESIGN.md format, ARIA role data).
- Instruments: `measure`, `compare`, `perf`, `triage` (damage score), `design-score`
  (plainness score), `check-budget` (context budget).
- Ten discovery questions per domain, two batches of five, enforced at the gate.
- Anti-fabrication layer: `check-provenance`, `check-scope-dodges`, `check-honesty`.
- `verify` (fast, no browser) and `verify:full` (adds samples, perf, compare, form, self-test).
- INP measured via Event Timing API (`inpMs: 200` in `rulesets/thresholds.json`).

## Gate status

| Command | Exit | Notes |
|---------|------|-------|
| `npm run verify` | 0 | fast half; tokens, skills, index, summary, assets, lock, engine, html, budget |
| `npm run verify:full` | 0 | full gate incl. perf, compare, form, triage, design-score, a11y, state |
| `npm run check:drift` | 0 | informational; 1 pin behind upstream |

## Remaining known limits

- Provenance check accepts an `http(s)` URL without fetching it.
- 1 of 14 borrowed pins behind upstream (informational only).
- A/B model arms unrun (opencode model resolution against the local endpoint unverified —
  see `tests/ab/README.md`).
- Pending uncommitted changes exist locally (12 modified + 20 untracked files) — not part of
  `v2-build` commits; user deferred committing them.

## How to merge `v2-build` → `master` (owner decision only)

```
git checkout master
git merge v2-build   # review the 60-commit diff first
```

Before merging:
1. Confirm `npm run verify` and `npm run verify:full` both exit 0 on master after merge.
2. Decide whether to incorporate the pending uncommitted changes (README/CHANGELOG/DECISIONS
   close-out edits are already on `v2-build`; the 12 modified + 20 untracked working-tree
   changes are local only).
3. Update `package.json` version if releasing (`1.2.0` → `2.0.0`).

## Commands to verify on any checkout

```
npm install
npm run verify
npm run verify:full
npm run check:drift        # informational, hits GitHub
```

## Contacts / decisions

- All 15 open questions answered and recorded as `DECISIONS.md` rows 87–101.
- `OPEN-QUESTIONS.md` cleared (none still open).
- `DECISIONS.md` row 102 records v2 close-out; merge to master is an owner decision.
