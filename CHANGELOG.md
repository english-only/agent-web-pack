# Changelog

All notable changes to this pack. Versions are semantic: routes and skill names are the
public interface.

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
