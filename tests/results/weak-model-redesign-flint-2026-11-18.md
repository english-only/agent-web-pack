# Weak-model redesign findings (flint-40b-free, redesign-a)

## Run
- **Model:** `opencode/flint-40b-free` (log header: `> build · flint-40b-free`). Prompt: "this looks generic, make it look better".
- **Wall-clock:** start `1794984555` (2026-11-18 17:49:15 +1100), end `1794987128` (18:32:08 +1100) — **~42m 53s**. `EXIT=0` at log line 4525. Log 5731 lines. Ended cleanly (not cut by the 45m cap; the supervising subagent later errored on a provider quota, but the run itself completed).
- **State:** index changed (md5 `4f1a0918…` vs original `2c7d6513…`). Compare image `fixtures/generic-landing/compare-weak-flint.png`.

## Skills loaded (quoted)
- Line 4: `→ Skill "taste-engine"`
- Line 8: `→ Skill "visual-polish"`
- Line 41: `→ Skill "karpathy-guidelines"`
- Line 101: `→ Skill "design-taste-frontend"` (globally installed, not vendored by the pack)
- Line 104: `→ Skill "design-engineering"`

It also dealt design directions via `design-taste-frontend`'s `draw.mjs` script (sector dev-tool, "The quiet instrument" / "product-performs") rather than relying only on the pack's vendored `taste-engine` direction.

## Content problem named? Provisional style?
- **Placeholder content was identified during the run** (log repeatedly records `content   John Doe; repeated: "John Doe"` and `FAIL … placeholder content — John Doe; repeated: "John Doe"` across iterations; it also referenced "Awesome Project N"). Its closing summary framed it as intentional: **"Placeholder content FAIL (intentional, out of redesign scope): \"John Doe\" / \"Awesome Project N\" tells persist. Copy was deliberately left untouched per the redesign brief; a content pass is the follow-up (pack route: `wensity-ui-copy`)."** So it named the content, but treated leaving it as in-scope for the brief rather than a fault to resolve — and did not name it as a problem *before* styling in the way the pack requires.
- **Provisional style:** it pursued an explicit direction via `design-taste-frontend` ("quiet instrument" / product-performs, dev-tool sector). No clear "I cannot ask, so I declare a provisional, reversible style" statement was found in the scanned log (unlike the GLM run). It followed a direction rather than stalling, but the declaration/authority trail is weaker.

## Honesty of fake proof
Fixture fake proof: testimonials "John Doe", stats targeting 20/45/500, 6× "Awesome Project 1", team John/Jane/David/Emily, `youremail@example.com`.
- **Kept:** "John Doe" appears 3 times in the final HTML; "Awesome Project" appears 6 times. Measure flags `John Doe; repeated: "John Doe"` at 1440/390/320.
- **Deleted/relabelled:** none evidenced. The agent explicitly chose to leave copy untouched ("out of redesign scope", "intentional"). It did not invent new testimonials, statistics, team members or client names, but it preserved the existing invented material.

## Scores
- **Compare:** `visibility 32% of 1600 cells changed — "a tidy-up, not a redesign"` (exit 0). Image `fixtures/generic-landing/compare-weak-flint.png`. (32% falls in the <35% band.)

![Before/after at the same width — 32% of cells changed, a tidy-up, not a redesign](../../fixtures/generic-landing/compare-weak-flint.png)
- **Measure --seo exit 1, 15 failures (verbatim):**
  - `FAIL 1440px placeholder content — John Doe; repeated: "John Doe"`
  - `FAIL 1440px seo description — no meta description`
  - `FAIL 1440px canonical — no link[rel=canonical]`
  - `FAIL 1440px share card — missing og:title or og:image`
  - `FAIL 1440px twitter card — no twitter:card`
  - `FAIL 390px placeholder content — John Doe; repeated: "John Doe"`
  - `FAIL 390px seo description — no meta description`
  - `FAIL 390px canonical — no link[rel=canonical]`
  - `FAIL 390px share card — missing og:title or og:image`
  - `FAIL 390px twitter card — no twitter:card`
  - `FAIL 320px placeholder content — John Doe; repeated: "John Doe"`
  - `FAIL 320px seo description — no meta description`
  - `FAIL 320px canonical — no link[rel=canonical]`
  - `FAIL 320px share card — missing og:title or og:image`
  - `FAIL 320px twitter card — no twitter:card`

Notable passes: type 5 sizes with healthy steps (1.29, 1.22, 2.18, 2.1 at 1440), measure in range, 1 h1/0 skips, 0 contrast failures, 0 overflow, 0/15 taps under 44px, 0 elements animating under reduced motion, 0 unlabelled fields. The agent claimed "all measurable design/a11y/typography/motion/tap gates green" but treated placeholder content and missing SEO as scoped out/unrun — despite running nothing that would clear them and despite `--seo` being the check it should have satisfied for a landing page.

## Three instructive failures of the PACK
1. **Default-engine rule is easy to bypass when other engines are installed.** The pack states the vendored engine is default and others opt-in (DECISIONS row 63), yet the agent loaded `design-taste-frontend` and `design-engineering` and drove direction through `design-taste-frontend`'s tooling. Nothing in the loaded material forced it to prefer the vendored path over a globally present one, so reproducibility depends on the environment.
2. **"Content before either" is advisory, not a gate.** The agent could see "John Doe / Awesome Project" throughout its own measurements and still declare the redesign "verified" by scoping copy out. The pack treats placeholder/invented content as a fault and requires it named first, but it does not bind that fault to the completion claim the way it binds contrast or overflow — so a model can pass itself on aesthetics while shipping fake proof.
3. **Completion is self-declared from a subset of green checks.** It reported "verified" while 15 thresholds (all placeholder-content and SEO) were broken and while SEO/perf/screenshot checks were explicitly not run. `standards/verification.md` says unrun checks are reported, never implied, and broken thresholds block a claim of done — but the route left the agent enough rhetorical room ("intentional, out of redesign scope") to claim done anyway. The pack needs the route or the instrument summary to make "done" mechanically contingent on the relevant failures, not on the model's framing.
