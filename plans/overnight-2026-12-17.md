# Overnight plan — finishing the v2 metamorphosis (2026-12-17)

**Branch:** `v2-build` (33 commits, `npm run verify` green). **Rule:** nothing merges to master; the
owner reviews the branch.

## What is done

- **Instruments:** `measure`, `compare`, `perf`, `triage` (damage score), `design-score` (plainness
  score), `check-budget`, `check-provenance` (stats + testimonials), `check-scope-dodges`,
  `design-lint`, `lock-assets` + one shared hash.
- **Process:** ten discovery questions enforced at the gate, `standards/triage.md`,
  `standards/design-score.md`, `standards/libraries.md` (library licences, React Bits position).
- **Assets that are real:** `assets/manifest/design-md` (the DESIGN.md format), `assets/data/aria-roles`,
  `assets/motion/{reveal-up, magnetic-button, spotlight-card, marquee}` — each browser-verified.
- **Licence positions recorded:** React Bits recommend-only (MIT + Commons Clause), Kokonut /
  Watermelon / ECharts / Anime.js / Motion clean, in `standards/libraries.md` + `THIRD-PARTY.md`.
- **Task D spike:** 39 broken thresholds → 0, design-score 100/100, 40% visible change.

## What is left

| # | Work | Why it matters | Size |
|---|---|---|---|
| 1 | **Triage must read the design score.** Today triage scores damage only, so a plain page that passes every check still says "repair". Wire triage to also run design-score and apply the two-instrument band rule (recorded 2026-12-09). | the ≥90% restyle rule | S |
| 2 | **Wire triage and design-score into the map.** Neither is in `AGENTS.md` or `index.json` — an agent never learns they exist. Add routes ("should I redesign or just fix", "how good is my site") and keep AGENTS.md ≤60 lines. | discovery of the instruments | S |
| 3 | **Section blueprints** — real HTML for hero, features, pricing, proof, CTA, footer; slot schema per section. | structure every rebuilt page needs | M |
| 4 | **Theme presets** by industry (law, SaaS, café, studio, non-profit), each a full token set with computed contrast. | kills the default purple gradient | M |
| 5 | **Font pairings** (OFL): Instrument Serif/Sans, Fraunces/Newsreader, Bricolage/Inter, Geist; links + licence note. | type is half of "looks expensive" | S |
| 6 | **Apache ECharts recipes** (Apache-2.0): real option factories for line/bar/donut, with a11y notes and targeted-import guidance. | every dashboard task | S |
| 7 | **Anime.js + Motion recipes** (MIT): when to reach for a library instead of CSS; 3 real, API-verified recipes (animejs v5, motion v15). | agents improvise animation badly | M |
| 8 | **State kit** — loading / empty / error / success markup for list, table, form, card. | the missing-state failure | S |
| 9 | **A11y layout patterns** — skip link, error summary, focus trap, keyboard menu — adapted from GOV.UK (MIT) / USWDS (public domain) with notices. | high-failure zone | S |
| 10 | **Design references wired in** — designtaste (recommend), awwwards-mcp (caveat), how an agent opens one. | real references, not screenshots | S |
| 11 | **Golden corpus ≥20 seeded defects** with machine-readable answer keys. | the moat | L |
| 12 | **A/B harness** — instructions for weak model ± pack, both scored by triage + design-score. | decides the thesis | M |
| 13 | **Docs refresh** — README + CHANGELOG v2 entries, OPEN-QUESTIONS, DECISIONS rows. | truthfulness | S |
| 14 | **Final gate** — `verify:full`, ledger, owner handoff. | | S |

## Order (overnight waves)

- **Wave 1 (parallel):** #3 sections, #4 themes, #5 fonts.
- **Wave 2 (parallel):** #6 charts, #7 animation, #8 state kit, #9 a11y layouts.
- **Wave 3 (parallel):** #1 triage+score integration, #2 routing, #10 references.
- **Wave 4:** #11 corpus, #12 A/B harness.
- **Wave 5:** #13 docs, #14 verification.

## Rules for every wave

- A new asset must pass `check-assets`; the controller regenerates `assets.lock.json` after each
  wave (one agent per asset directory; nobody hand-edits the lock).
- Every new gate ships a fixture that fails before the fix.
- No placeholders: real content, real licence notice, real upstream where borrowed.
- Every demo must pass `measure` / `design-lint`.
- Commit per unit; no push; no merge.

## Progress

- **Wave 1 — done.** Themes (5, AA contrast, design-lint clean), fonts (8 OFL-verified pairings),
  sections (6 blueprints; shared-stylesheet contract recorded as DECISIONS row 84), motion (4
  browser-verified primitives). 22 assets locked, `check-assets` clean.
- **Wave 2 — done.** ECharts recipes (v6 verified via Context7, aria components, targeted imports),
  Anime.js v5 + Motion v15 recipes (both APIs verified via Context7; the brief's guess about
  `mediaQueries` was corrected to the documented form), state kit (16 state templates, announced,
  reduced-motion safe), a11y layouts (skip link, error summary, focus trap, disclosure; `inert`
  confirmed Baseline via MDN). All six wave gates wired into `verify:full`.
- **Wave 3 — done.** Triage reads the design score (`282a661`): broken-mobile 54 damage / 68 design
  → restyle; the spike 0 / 100 → repair. Routing item remaining.
- **Wave 2 — complete.** Buttons ×8 and micro-interactions ×7 committed and flattened into
  `motion/<id>` per the flat-directory contract (row 86); all 15 verified 6/6 plus interaction
  suites. Golden corpus: **20 pages green** (`test-golden.mjs`), A/B harness working
  (prepare → collect → compare, validated on the broken-mobile fixture), slop checker live
  (12 tells on the vibecoded fixture, clean page spotless), polish diagnostics in the design
  score (zero weight, reported not scored). Docs refreshed.
- **Remaining:** the A/B run itself (needs a model + hours), the final ledger row, owner handoff.

- Wave 1: **done** — themes (5 presets, AA contrast verified), fonts (8 OFL-verified pairings),
  motion (4 browser-verified primitives). Sections in flight.
- Wave 3 (item 1): **done** — triage runs design-score and applies the two-instrument band rule;
  `standards/triage.md` carries the table. Broken-mobile: 54 damage / 68 design → restyle.
- Wave 2: **in flight** — charts, animation, state kit, a11y patterns.
