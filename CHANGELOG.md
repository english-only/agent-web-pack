# Changelog

All notable changes to this pack. Versions are semantic: routes and skill names are the
public interface.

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
- **GitHub Actions** running `verify` and `verify:full` on every push.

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
