---
name: ops
summary: Performance, budgets, CI and the pack's own gates — proving the result holds before it ships.
assets: []
budgetBytes: 0
routes:
  - performance
  - site-audit
---

# Ops

## When to use

"It's slow", "takes forever to load", "audit my site", or any request to make
checks, budgets or CI enforce what the standards say.

## What to load

- `core-web-vitals` or `performance` for the request, then
  `standards/performance.md`; `web-quality-audit` for "what should I fix
  first"; `standards/verification.md` for the evidence rule.

## What to check

- Measure before optimising, at the width the person cares about:
  `node scripts/perf.mjs <file|url>`. A cold lab load — never call it "passing
  Core Web Vitals", and never estimate INP from load timing.
- Budgets: total transfer under 1500KB, JavaScript under 300KB, LCP under
  2.5s; recalibrate per project and record where the project can find them.
- Fix order: images first, then fonts, then JS weight and long tasks. Never
  lazy-load the hero.
- The pack itself: `npm run verify` for content checks, `npm run verify:full`
  before a release; `check:drift` for upstream movement.

## Failure modes

- Optimising a page whose real problem is one 6MB photograph.
- A lab pass reported as a field metric; "the site passes Core Web Vitals"
  said from one cold load.
- Fixing layout shift by reserving space for content that never arrives.
- Claiming speed without naming the budget that was met, or shipping an
  unverified number.
