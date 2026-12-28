---
name: agent-web-pack
description: Adopt the Agent Web Pack — a source of truth for building websites well. Use when building, redesigning, reviewing, scaling, testing, or securing any website or app, so the agent follows the pack's map, standards, and verification gates instead of improvising.
license: MIT
metadata:
  pack: agent-web-pack
  upstream: pack
  version: "1.0.0"
---

# Agent Web Pack

This skill makes the agent adopt the pack's discipline instead of improvising. The pack
lives in this repository: `AGENTS.md` is the map, `index.json` the machine-readable map,
`DOMAINS/` the domain cards, `standards/` the constraints, `tokens/` the values,
`.agents/skills/` the engines and guardrails, `scripts/` the instruments.

## Adopt

1. Read `AGENTS.md` first — the 60-line map. Match the user's words to a route, then load
   only the files that route names. Never load the whole pack.
2. Load one route. Load a second only when the work genuinely overlaps.
3. Before loading a design engine, check the claim: if the copy is placeholder, say so
   first.
4. Content before style. Hierarchy before decoration. Two gaps, not one. One accent.
   Motion earns its place. Every state exists. Mobile is its own layout.
5. Never invent a value — use `tokens/core.tokens.json` or the project's own tokens.
6. Never add a dependency without asking, and never duplicate one the project already has.

## Verify before "done"

- Visual/layout/responsive/a11y/forms: `node scripts/measure.mjs <url|file>`.
- Redesign landed: `node scripts/compare.mjs <before> <after> --route redesign`.
- Performance: `node scripts/perf.mjs <url|file>`.
- Pack itself: `npm run verify`, then `npm run verify:full` before release.
- A borrowed form: `npm run check:form`.
- Say what you did not verify. Silence about an unrun check reads as "not run".

## Break-it and security before launch

Run `standards/break-it-and-scaling.md` (§6) and `standards/security-checklist.md` and fix
every failure. See `standards/verification.md` for the evidence rule.

## Backend triage

When a backend or scaling task arises, run the triage procedure in
`standards/backend-distributed.md`: inventory the project, classify each item as
implement / not applicable / excluded with a one-line reason, rank the implement set by
gain over effort, implement the top of the list, and report which were implemented,
excluded and why, and which are not applicable and why.

## Effects and navigation

When designing, pick from `standards/effects.md` (§1 named effects, §2 navigation
patterns) instead of generic fades, grids and hamburger menus. See `assets/motion/` for
the 16 shipped primitives and prefer them where close.

## Operating rules

- Pick named effects and navigation patterns from `standards/effects.md`, not generic
  fades and hamburger menus.
- Enforce `standards/visual.md` (§3 UI defaults) and generate colour via §4 golden ratio
  unless brand colours are provided.
- For backend work, apply `standards/backend-distributed.md` and review it item by item,
  stating implemented / deferred / not applicable and why.
- Before declaring anything done, run `standards/break-it-and-scaling.md` (§6) and
  `standards/security-checklist.md` and fix every failure.
- Flag risks explicitly: scaling limits, security holes, missing observability, missing
  backups/rollbacks, cost risks.
- Prefer production-ready defaults over demo-ready shortcuts.

## References

- `AGENTS.md` — the map.
- `index.json` — the machine-readable map.
- `DOMAINS/` — domain cards.
- `standards/` — constraints and reasoning.
- `tokens/core.tokens.json` — default scale.
- `scripts/measure.mjs`, `scripts/compare.mjs`, `scripts/perf.mjs` — instruments.
- `CONTRIBUTING.md` — how to vendor, route and verify a change.
