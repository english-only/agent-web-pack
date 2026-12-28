# Execution plan — v2 Phase 0 remainder and Phase 1

**Branch:** `v2-build` (off master at `087db90`). Commits: `30cbe5c` assets, `385e4ce` anti-fabrication.
**Authority:** `/home/raghav/.opencode/plan/SPEC.md` (14 sections, owner-approved 2026-12-07).
**Rule:** the owner merges. The agent commits to the branch, never to master, never pushes unprompted.

## State at plan start (verified)

- `npm run verify` exit 0; `npm run verify:full` exit 0.
- Asset contract live: 30-type schema, lockfile with payload hashes, budget gate.
- Anti-fabrication live: provenance + scope-dodge checkers, `content-honesty` skill, negative fixture.
- Seven domain cards, 43–55 lines each.
- **Open defect:** `check:index` prints `(+1 pending routing: content-honesty)` — a skill with no route.
- `AGENTS.md` is 156 lines against the SPEC's 60-line target.
- `index.json` has no `domain` field on any of its 13 routes.
- `install.sh` has no profile support.
- No `DESIGN.md` manifest or lint.

## Task A — routing (closes the defect)

1. Split `AGENTS.md` into a ≤60-line map. Keep: header, how-to-use (4 bullets), the route table
   (phrase → domain card + skills), the engine/guardrail rule, the vendored-engine rule, the
   always-on rules compressed to point at `standards/`, and the "what's in the pack" line.
   Move out: the nine defaults (already stated in `standards/content.md`, `visual.md`,
   `responsive.md`, `verification.md` — replace with one pointer line), and the long instrument
   descriptions (to `standards/verification.md`, where they belong).
2. Add `"domain"` to every route in `index.json` (one of the seven), and add a `content-honesty`
   route with real phrases ("is this done", "did you verify", "fake testimonials", "out of scope").
3. Remove the `route: pending` marker from the skill's frontmatter and make `check-index` fail on
   any pending route rather than tolerate it.
4. `check-index` also validates: every route's domain exists as a `DOMAINS/<name>.md`, and every
   domain card is referenced by at least one route.

**Acceptance:** `AGENTS.md` ≤60 lines (gate-enforced); `check:index` exits 0 with zero pending;
every route resolves phrase → domain → card; `npm run verify` exit 0.

## Task B — install profiles (independent of A)

`install.sh [--profile=core|design|engineering|full] [--dry-run] [--yes]`:
- `core`: AGENTS.md, DOMAINS/, skills, standards, tokens, rulesets, schemas, scripts.
- `design`: core + assets/{theme,section,motion,font,icons} + DESIGN.md template.
- `engineering`: core + assets/{gate,config,security} + gates.
- `full`: everything.
- `--dry-run` prints planned operations, writes nothing. Idempotent: second run reports
  "nothing to do". Never overwrites an existing file without `--yes`.

**Acceptance:** four clean installs into empty dirs; `--dry-run` writes nothing (verified by
comparing a directory listing before/after); second real run is a no-op; a conflicting existing
file is reported and skipped without `--yes`.

## Task C — DESIGN.md manifest (independent of A and B)

1. Vendor `google-labs/design.md` conformance rules (Apache-2.0, NOTICE shipped) — the format we
   adopt: YAML token front matter + prose sections.
2. `assets/manifest/design-md/`: template with the `brief:` block the discovery module writes
   (purpose, audience, industry, tone, success criterion, plus the chosen direction), `asset.json`,
   `LICENSE-NOTICE.md`.
3. `scripts/design-lint.mjs`: validates required fields, DTCG-valid tokens, accent count = 1,
   contrast pass on text pairs, no orphan tokens (declared but unused, or used but undeclared),
   and that every `brief:` answer maps to a manifest field (the utilisation gate).
4. Register the asset in `assets.lock.json`; add `check:design` to `verify`.

**Acceptance:** three fixtures (valid, missing-required-field, contrast-fail) produce pass/fail/fail
with the right messages; a discovery answer with no matching field fails the utilisation gate.

## Task D — Phase 1 spike (the visible delta)

One page, end to end, proving the thesis before building the whole asset set: take the generic
fixture, apply theme derivation + fluid type + motion + one section blueprint, and measure.
Targets: `compare` ≥60%, `measure --seo` clean at 320/390/1440, no motion under reduced-motion.
Gate on results before investing in the full Phase 1 asset library.

## Order and parallelism

A first (it edits `AGENTS.md` and `index.json`, which nothing else touches). Then B and C in
parallel with disjoint file ownership. D last, because it needs C's manifest.

## Task A status — done on `v2-build`

- `AGENTS.md` restructured to 59 lines: 3-line header, 4 how-to-use bullets, a 14-row table
  naming the domain card + skills per route (content-honesty added), engine/guardrail +
  vendored-engine rule, Not covered, exactly four always-on rules, what's-in-the-pack.
- The nine defaults and the long instrument paragraphs moved verbatim into
  `standards/verification.md` ("## The defaults", "## Instruments at a glance"); the
  placeholder-content paragraph moved to "## Content honesty" there; the tokens and dependency
  lines moved under "The defaults".
- `index.json`: `domain` on all 14 routes; new `content-honesty` route (7 phrases) loading the
  skill + `check-provenance.mjs` + `check-scope-dodges.mjs`; domain per route chosen from the
  cards' own `routes:` lists — redesign → ai-ui, form-broken → security, writing-code → backend,
  site-audit → process, performance → ops, so every card is referenced by ≥1 route.
- `check-index.mjs`: `route: pending` now FAILS (tolerance removed); route `domain` required,
  in the SPEC §3 seven, and must exist as `DOMAINS/<domain>.md`; every domain card must be
  referenced by ≥1 route. Existing checks kept (paths, unique phrases, ≥3 phrases, skill named
  in AGENTS.md and README).
- `route: pending` removed from the content-honesty frontmatter. README got one added route row
  (outside Task A's file list — required by the kept README-mention check; flagged to owner).
- Verify: `check:index` exit 0 (14 routes, 150 phrases, 15 skills, 7/7 domains), `npm run verify`
  exit 0, AGENTS.md 59 lines.
- Open follow-up: `DOMAINS/frontend.md` frontmatter does not list the typography and
  accessibility routes (and cards over-list routes whose primary domain is elsewhere); no
  checker enforces card ↔ route consistency, and Task A may not edit `DOMAINS/`.

## Rules for every task

- No new dependencies. No weakened checks. No edits to `.agents/skills/` bodies (frontmatter only,
  and own skills only).
- Test-first where a checker is involved: write the failing assertion, then the fix.
- `npm run verify` exit 0 at the end of every task; `verify:full` at the end of the phase.
- Commit per task, imperative message, explicit staging (never `git add -A`), no push, no merge.
