# Changelog

All notable changes to this pack. Versions are semantic: routes and skill names are the
public interface.

## 2.0.0 — released on `v2-build`

The pack becomes an asset system: skills are one asset type of thirty, and the map is tiered so a

### Added (metamorphosis wave, 2026-12-17)

- **Triage** — `scripts/triage.mjs` + `standards/triage.md`: a damage score from `measure` and
  `perf` that bands a page as rebuild (≥90% target), restyle (≥60%) or repair (<10%). It runs
  `design-score` itself, because damage alone cannot see a plain-but-intact page.
- **Design score** — `scripts/design-score.mjs` + `standards/design-score.md`: 100 points across
  eight dimensions, each labelled `measured` or `craft` in the output. Calibration: ≥85 reads as
  professionally art-directed, 60–84 competent but plain, <60 template-grade.
- **Ten questions before any change** — every domain bank now holds exactly ten, split 5+5, the
  floor enforced by `discover-lint`; repair asks ten too, about scope and constraints.
- **Eight task-type declarations** — `standards/task-types.md` + `.json`, mandatory/optional/
  most-missed per type, with citable thresholds separated from craft conventions.
- **22 real assets** — 4 motion primitives (browser-verified reduced-motion), 6 section
  blueprints (slotted HTML, measured demos), 5 industry themes (design-lint clean, computed AA
  contrast), font pairings (16 families verified OFL), the DESIGN.md format, ARIA role data,
  ECharts recipes (v6 API verified via Context7), Anime.js v5 + Motion v15 recipes (both APIs
  verified via Context7), the state kit (16 state templates), a11y layout patterns.
- **The anti-fabrication layer widened** — the provenance checker now catches attribute-borne
  statistics, microdata ratings, script variables, and fabricated testimonials (blockquotes and
  name-plus-role lines), accepting them only when the page declares itself sample content;
  "verified" means the claimed source file exists.
- **`standards/libraries.md`** — the library decision table with verified licences and real
  weights (ECharts 60MB, Anime.js 2.4MB, Motion 1.1MB); React Bits recorded as recommend-only
  under its MIT + Commons Clause licence.
- **A per-route context budget gate** (`check-budget`), the map line cap, and a lockfile
  generator sharing one hash implementation with the gate.
- **Installer guards** — `--yes` refuses system paths, `$HOME`, and any directory holding the
  user's files.

### Known limits (v2 branch)

- The per-route budget cap is 45% of a 32k window, not the spec's 15–20%: measured routes cost
  9–32% because vendored skills are 10–15 KB each. Progressive disclosure — summary-first loading —
  is implemented and gate-enforced via `check:summary`.
- The provenance check accepts an `http(s)` URL without fetching it.
- Weak-model behaviour is instrumented but not yet scored: the golden corpus and A/B harness are
  the next pieces.
30B model can hold it. Nothing here is merged to master yet.

### Added

- **Four tiers** — `AGENTS.md` (59 lines) → `DOMAINS/*.md` (7 cards, ≤80 lines, one per task) →
  `assets/` → skills. Every route names its domain card, and `check-index` enforces the chain.
- **The asset contract** — `schemas/asset.schema.json` (30 types), `assets.lock.json` with a
  payload hash per asset, `LICENSE-NOTICE.md` required for anything non-MIT/CC0, and
  `scripts/check-assets.mjs` recomputing hash and cost rather than trusting them.
- **Two real assets** — ARIA role data (Apache-2.0, pinned to `aria-query`) and the DESIGN.md
  manifest format (Apache-2.0, from Google Labs' design.md repository), with `scripts/design-lint.mjs`
  enforcing required fields, DTCG tokens, one accent, WCAG 4.5:1 contrast, no orphan tokens and a
  utilisation gate for the brief.
- **The anti-fabrication module** — the `content-honesty` skill (five rules) plus two real checks:
  `check-provenance.mjs` (a statistic needs a `data-provenance` that resolves to a real file or URL;
  counters, attributes, microdata and script variables all count) and `check-scope-dodges.mjs`
  ("out of scope" needs a recorded decision with evidence). Negative fixtures for both.
- **Install profiles** — `core`, `design`, `engineering`, `full`, with `--dry-run`, merge-never-
  overwrite, and guards that refuse system paths, `$HOME`, and any directory holding the user's
  files.
- **Eight task-type declarations** — `standards/task-types.md` + `.json`, with mandatory, optional
  and most-missed categories per type, and a separate list of citable thresholds versus craft
  conventions.
- **A per-route context budget** — `scripts/check-budget.mjs` measures what a route actually loads
  (map + card + named files) against a 32k or 128k window and fails when it grows.

### Known limits

- The context budget's cap is 35% at a 32k window, not the 15–20% the spec aspired to: measured
  routes cost 9–32.5% because vendored skills are 10–15 KB each. Progressive disclosure (load a
  summary, fetch the body on demand) is implemented — summary-first loading active, gate-enforced
  via `check:summary`.
- The provenance check accepts an `http(s)` URL without fetching it, so a URL points at a claim
  rather than proving one.
- Only two of the thirty asset types ship; the rest are catalogue entries.

### Completed (v2 close)

- **DECISIONS rows 87–101** — the 15 answered open questions, settled in the decision ledger.
- **INP measured via the Event Timing API** — `scripts/perf.mjs` measures INP from real pointer
  interactions; budget `inpMs: 200` in `rulesets/thresholds.json`.
- **`scripts/diff-findings.mjs`** — pre-existing vs introduced failure diff.
- **INCOMPLETE marker convention** — `standards/verification.md`.
- **`scripts/check-summaries.mjs` + 17 `summary.txt` files** — under `.agents/skills/*/`, enforced
  by `check:summary` in the `verify` gate.

## 1.2.0 — 2026-11-17

Almost everything that can be borrowed now is borrowed. Three skills remain ours, because no
permissively licensed upstream states those policies.

### Added

- **`form-ux-skill`** (MIT, vendored) for form semantics, validation, localisation and error
  recovery. `wire-a-form` shrinks to the delivery bridge: endpoint contract, status codes, spam,
  the notification email, and how to verify it.
- **`seo`, `accessibility`, `performance`, `core-web-vitals` and `web-quality-audit`** (MIT, Addy Osmani's
  `web-quality-skills`, vendored as five skills). Replaces our `get-found-on-google` and
  `check-accessibility`, and adds a performance route the pack previously only talked about.
- **`wensity-layout`** (MIT, vendored) for spacing, grids, alignment and responsive structure.
- **A performance route** — "it's slow", "page speed", "core web vitals" — and a site-audit route
  for "audit my site" and "what should I fix first".
- **A build route** — "build me a landing page", "add a hero", "add a pricing section". The engine
  chooses direction, the content standard sets the claim first.
- **`scripts/check-upstream.mjs`** (`npm run check:drift`): asks GitHub how far each pinned commit
  is behind its repository's head and which local paths use it. Deliberately outside the gate, so
  the gate never needs a network.
- **`check:links`** in the gate: every relative link in the pack's own markdown must resolve, which
  is the lesson the vendored engine taught by shipping references without their files.
- **`check:engine`** in the gate: the vendored `taste-engine` runs its own validator, so a broken
  copy is caught rather than discovered later.
- **`scripts/perf.mjs`** — cold-cache LCP, CLS, TTFB, transfer and JS weight against budgets.
  The original landing fixture fails it with 17.4MB of images and 332KB of JavaScript.
- **`scripts/test-form-sample.mjs`** boots the form sample and asserts 200, 422 with field errors,
  a silent honeypot and a 429, so the sample is tested rather than described.
- **The self-test now covers three fixtures**, not one: landing faults, mobile overflow and tap
  targets, and unlabelled form fields.
- **Eight bridge rules** reconciling the engine with our standards, including the precedence
  ladder, content-before-style, extra colour roles, serif versus sans, and the engine's SEO module.

### Changed

- The vendored engine is the default for redesign. Other installed engines are used only when the
  person asks for one, so behaviour does not change with whatever happens to be on the machine.
- `visual-polish` is now unambiguously the guardrail: its description no longer claims the redesign
  phrases, so it and the engine stop firing on the same request.
- `wensity-ui-copy` gained a labelled pack overlay: sample names and numbers are labelled in the
  page, and `standards/content.md` outranks it on anything a reader could mistake for fact.
- Thresholds and prose aligned: type sizes three to five (steps ≥ 1.15), accent tolerance stated,
  SEO title and description ranges matched to the checker.
- `taste-engine` is vendored whole, tests included, so its upstream validator passes and none of
  its internal links dangle.

### Removed

- `get-found-on-google` and `check-accessibility` — superseded by the borrowed skills above.
- `pa11y` as a dependency: nothing in the gate used it, and it was the undeclared source of the
  browser the measurement needs. `puppeteer` is now declared, and CI installs Chrome explicitly.

### Evidence

The redesign route was tested end to end: `taste-engine` chose a provisional Swiss-editorial
direction, `visual-polish` deleted the invented proof rather than dressing it, the result changed
41% of the first screen and passed `measure --seo` with no threshold broken at 1440, 390 and 320.
The comparison image and the full account are in `fixtures/generic-landing/`.

### Hardened (2026-11-18, after the weak-model runs)

- **`compare.mjs --route repair`**: the verdict line reads a small change as the success it is on
  a repair, instead of the redesign wording "invisible". Default unchanged.
- **The redesign route loads `standards/content.md`**, and `AGENTS.md` states that placeholder or
  invented content may not sit behind a "done" claim.
- **"The vendored engine is the default; other installed engines are opt-in"** is now stated in
  `AGENTS.md`, after a run picked up globally installed engines on its own.

### Added (charter and weak-model evidence, 2026-11-18)

- **`CHARTER.md`** states the pack's website scope — content, presentation, website-depth middle-end
  and measurable quality — and what it does not govern.
- **`standards/verification.md`** states when work counts as done and that broken thresholds block a
  claim of completion, not an edit in progress (rows 65, 66).
- **Weak-model test results** recorded in `tests/results/`: mobile repair on `flint-40b-free`
  (correct routing, 1% change, in-scope defects fixed), redesign on `glm-5.3-flash-free` (37%,
  provisional style declared, fake proof kept, quota-cut with 22 failures), redesign on
  `flint-40b-free` (43 min, 32% tidy-up, fake proof kept, 15 placeholder/SEO failures, claimed
  "verified" by scoping copy out). Compare images and raw findings kept alongside.

### Known limits

- `scripts/perf.mjs` measures a cold lab load. Core Web Vitals are field metrics at the 75th
  percentile, so a lab pass is necessary and not sufficient, and INP is not measured at all.
- The engine asks one style question before building; in a non-interactive run the pack authorises
  a provisional choice, which is a guess the person may reject.

## 1.1.0 — 2026-11-17

The pack stopped writing its own design advice and started bridging to people who do it better.

### Added

- **`taste-engine`** (MIT, vendored, pinned `9373027`) as the redesign engine. Named style packs,
  anti-slop audit, SEO module. "Make it pop" now routes here.
- **`wensity-layout`** (MIT, vendored) for spacing, grids, alignment, containers and responsive
  structure. The third Wensity skill, completing the set.
- **A route split by intent:** redesign (visible change) versus repair (a named defect). They
  load different skills and are judged differently.
- **`AGENTS.md` states the engine/guardrail division** so a borrowed skill is never mistaken for
  a rule, or a rule for a design decision.
- **GitHub Actions** running `verify` and `verify:full` on pushes to `master` and on pull requests.

### Changed

- `visual-polish` is now the guardrail and repair path: content check, diagnosis order,
  measurement. It no longer claims to be what makes a page look different.
- `standards/inspiration.md` gained the engine/guardrail rules, including what to do when
  `taste-engine`'s style question can't be answered in a non-interactive run.

### Removed

- `choose-a-direction` — ours, and superseded by the engine.

### Known limits

- Impeccable (Apache 2.0) is recommended but not vendored: it ships a binary launcher.
- `design-taste-frontend` (installed on some machines) has no licence and cannot be shipped.

## 1.0.0 — 2026-11-16

First release. Nine routes, nine skills (six written here, three borrowed), a measurement
layer, two sample pages, and a gate.

### Added

- **Nine routes** keyed on what people actually say, in `AGENTS.md` and `index.json`:
  make it pop, broken on mobile, form doesn't work, can't be found on Google, accessibility,
  choice of direction, typography, UI copy, and general code work.
- **Skills:** `visual-polish`, `fix-mobile-layout`, `wire-a-form`, `get-found-on-google`,
  `check-accessibility`, `choose-a-direction`, plus borrowed `karpathy-guidelines`,
  `wensity-typography`, `wensity-ui-copy`.
- **Standards:** visual, content, responsive, forms, SEO, accessibility, inspiration.
- **`scripts/measure.mjs`** — type sizes and steps, characters per line, spacing tiers,
  contrast pairs with ratios, accent count, heading order, overflow, tap targets, unlabelled
  fields, missing alt, images without dimensions, and motion under reduced motion. `--seo`
  adds title, description, canonical, Open Graph and Twitter card.
- **`rulesets/thresholds.json`** — the numbers the measurement enforces, in one place.
- **`tokens/core.tokens.json`** — a DTCG 2025.10 default scale for projects with no tokens.
- **Samples:** `samples/landing` and `samples/form`, both passing the pack's own checks.
- **`install.sh`** — links the pack into a project, never overwrites real files, verifies
  that every link resolves and every skill passes the Agent Skills spec.
- **Gates:** `npm run verify` (tokens, skills, index, sample HTML) and `npm run verify:full`
  (adds sample measurement and a fixture self-test that asserts nine known faults are still
  detected).

### Fixed

- Terrazzo removed as a token validator: it passes files with invalid `$type`. The vendored
  DTCG JSON Schema is the authority.
- `whenToUse` removed from skill frontmatter; the Agent Skills spec rejects it.
- Line length measured per rendered line rather than element width divided by glyph width,
  which overstated every paragraph.
- Placeholder detection no longer flags form labels, which taught agents to rename good ones.
- Body size judged on paragraphs, not on the most common text size, so dense app UIs are not
  failed for being dense.
- Accent count includes button backgrounds and icons, not only text colour.
- Tap targets inside a label measured as the label, and inline links exempted, per the
  standards' own exceptions.
- `install.sh` links `standards/`, `tokens/`, `rulesets/`, `scripts/` and `schemas/`; without
  them every relative path broke after install.
- `measure.mjs` resolves its thresholds relative to the script, not the working directory.

### Known limits

- No route for authentication, payments, CMS, deployment, databases, or whole-site performance.
- Keyboard, screen-reader and focus behaviour are checked by hand, not by script.
- Upstream drift on the three borrowed skills is checked manually.
