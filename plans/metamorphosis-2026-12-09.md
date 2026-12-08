# Plan: metamorphosis — triage, ten questions, real assets

**Owner's brief (2026-12-09):** most sites should come out ≥90% restyled; a basic vibecoded site
should be a 100% makeover; some sites need only a small fix. Before changing anything, ask at least
ten questions. Rebuild every asset with real references — no placeholders. Research every asset
type. Whole-project transformation.

## The three problems this has to solve

1. **Triage is missing.** Today the pack has "redesign" and "repair" as fixed behaviours chosen by
   the user's words. The owner's rule is a judgement about the *site*, not the sentence: how far
   gone is it, how much does it need? A 39-broken-threshold placeholder page deserves a rebuild; a
   page with good bones and a bad section deserves a fix.
2. **Discovery caps at 10 and is route-dependent.** The owner wants **at least 10, always**, before
   any change. That is a deliberate reversal of the earlier "repair asks zero" rule and it must be
   recorded as such.
3. **The assets are two real ones plus a catalogue.** "No placeholders" means: every shipped asset
   has a verified upstream, a pinned commit, a licence notice, and content that is real.

## Work items

### A. Research (parallel, no writes)
- A1 licence audit of every named library: React Bits, Watermelon UI, Kokonut UI, Apache ECharts,
  Anime.js, Motion, Magic UI, motion-primitives, Tailark.
- A2 the three named resources: designtaste, awwwards-mcp, design-inspiration-mcp — existence,
  terms, licence, whether they scrape.
- A3 what separates a $10k site from a $1k one, measured — a checklist per task type, citable.
- A4 asset-type sweep: for each of the 30 types, the best licence-clean real source.

### B. Triage (`standards/triage.md` + `scripts/triage.mjs`)
A deterministic score from the existing instruments plus a small set of structural signals:

| Signal | Weight | Source |
|---|---|---|
| broken `measure` findings per width | high | `measure --json` |
| placeholder tells | high | `measure --json` |
| contrast failures | high | `measure --json` |
| no `h1` / skipped levels | medium | measure |
| type sizes > 5 or steps < 1.15 | medium | measure |
| tap targets < 44px (mobile) | medium | measure |
| reduced-motion violations | medium | measure |
| missing meta/canonical/OG | low | `measure --seo` |
| page weight > 1.5 MB | low | `perf` |

Output: `rebuild` (≥60 points), `restyle` (25–59), `repair` (<25), each with the reasons listed and
the target band the owner asked for:
- **rebuild** → target ≥90% visible change, and 100% when the page is placeholder-driven.
- **restyle** → target ≥60%.
- **repair** → target <10%, fix only what the score names.

The agent may override the score, but must state why and record it. The gate checks the band
matches the triage verdict.

### C. Ten questions (`standards/discovery.md`, `questions/*.json`)
Always ask **at least ten**, in two batches of five, with "use defaults for the rest" available
after batch one. Batch 1: brief (purpose, audience, industry, tone, success). Batch 2: execution
(scale, content, constraints, must-keep, integrations/pages). Repair still asks, but the questions
are about scope and constraints rather than art direction. Update the lint's ceiling and the
utilisation map; extend `questions/*.json` to reach ten per domain.

### D. Real assets (no placeholders)
Ship only what has a verified upstream and real content:
- **motion recipes** — real CSS, verified against reduced-motion in the browser, sourced from
  documented easing curves (Material 3 tokens, easings.net values) and authored ones.
- **section blueprints** — real layouts (hero, features, pricing, proof, CTA, footer) with slot
  schemas, built here, tested by measure.
- **theme presets** — industry-derived palettes with computed APCA/WCAG contrast, each verified by
  `design-lint` on a real manifest.
- **chart guidance** — Apache ECharts (Apache-2.0) recipes for the dataviz cases agents get wrong.
- **motion library guidance** — Anime.js (MIT) and Motion (MIT) decision rules, with real API
  verified via Context7 at build time, not memory.
- Escape hatches for the no-redistribution libraries (React Bits, Aceternity): link, never vendor;
  state the licence position in `THIRD-PARTY.md`.

### E. Wiring
`check:triage`, `check:assets` extended to the new types, `AGENTS.md` routes for triage and the
ten-question flow, `index.json` domains, DECISIONS rows for every reversal.


## Finding during build: triage measures damage, not plainness

Running triage on the Task D spike returned **0 → repair**, because it breaks no threshold. That is
correct for what triage measures and wrong for the owner's rule: a page can pass every check and
still be the generic purple-gradient site. Two instruments, two questions:

- **triage** (0–100) — how broken is it? broken findings, placeholders, contrast, headings, taps,
  motion, SEO, weight.
- **design-score** (0–100) — how far from art-directed is it? typography craft, spacing rhythm,
  colour discipline, hierarchy, motion, states, honesty, weight.

**The band comes from both.** Decision rule:

| triage | design-score | verdict |
|---|---|---|
| ≥60 | any | rebuild |
| any | <60 | restyle or rebuild (a plain but intact page still needs the visible change) |
| <25 | ≥85 | repair |
| <25 | 60–84 | restyle light |
| <25 | — | repair, and say what the score found |

So a page that passes every threshold but scores 55 on design still gets a restyle, which is exactly
the owner's "typical vibecoded site deserves a makeover". Triage alone would have called it repair.

This must be wired: `triage.mjs` reads the design score and states both numbers; the gate checks the
band matches the pair, not triage alone.

## Order

A1+A2 first (they decide what D can even ship). Then B and C in parallel (both are prose+tests,
disjoint files). Then D in waves, each wave gated by `design-lint`/`measure`. Then E.

## Rules

- No asset without a verified licence and a pinned commit.
- No claim in a doc that a command cannot verify.
- Every new gate ships a fixture that fails before the fix.
- Branch `v2-build`; commit per unit; owner merges.
