# Final review — v2 build close-out (2026-12-27)

Branch: `v2-build` (60 commits ahead of master, pushed to `origin/v2-build`). Not merged to
master — merge is an owner decision.

## Gate results

| Command | Exit status | Notes |
|---------|-------------|-------|
| `npm run verify` | 0 | tokens, skills, index, summary, assets, lock-assets, tasktypes, links, engine, html, discovery, budget — all pass. AGENTS.md 60 lines (cap 60). |
| `npm run verify:full` | 0 | verify + samples, perf, compare, form, provenance, scopes, honesty, selftest, gatefail, design, install, discovery, triage, budget--class=B, design-score, themes, fonts, charts, animation, a11y, state — all pass. |
| `npm run check:drift` | 0 | Informational (never in gate). 14 pins checked, 1 behind upstream (design-tokens community group). No action required. |

## Close-out items landed

- Design-references phrases added to the redesign route in `AGENTS.md` and `index.json` (AGENTS.md still 60 lines).
- `README.md` refreshed: INP measured via Event Timing API (budget `inpMs: 200`), asset/instrument counts updated (42 assets, 5 instruments), Known gaps trimmed.
- `CHANGELOG.md`: `2.0.0 — released on v2-build`; progressive disclosure marked implemented; "Completed (v2 close)" subsection added (rows 87–101, INP, diff-findings, INCOMPLETE marker, check-summaries).
- `DECISIONS.md` row 102: v2 build complete on `v2-build`, gate green, handoff pending.
- `tests/ab/README.md` written; A/B arms prepared but unrun (model endpoint reachable but opencode model resolution unverified — see README).
- `HANDOFF.md` created at repo root.

## Remaining known limits (carried from CHANGELOG)

- Provenance check accepts an `http(s)` URL without fetching it.
- 1 of 14 borrowed pins is behind upstream (informational only).

## What the owner runs to verify

```
cd /home/raghav/Raghav/Permanent\ Web\ Dev\ Skill
npm install
npm run verify                 # fast half, exit 0
npm run verify:full            # full gate, exit 0
npm run check:drift            # informational upstream drift
```

## Out of scope for close-out

- Committing pending uncommitted changes (12 modified + 20 untracked files; user deferred).
- Merging `v2-build` → `master` (owner decision).
- Running the A/B model arms (needs working opencode model turn + hours).
