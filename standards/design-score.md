# Design score

How good is this page's design, as a number a person can check. Run
`node scripts/design-score.mjs <url|file>` and read the FAIL lines; the full
weights and honesty rules are below. It is the quality counterpart to
`standards/triage.md`: triage asks how far gone a page is, this asks how close
it sits to professionally art-directed.

## The score

/100, from `measure --json`, `perf --json`, `check-provenance --json` and one
structural pass (landmarks, hero, line-height, max-widths, durations, focus,
accent reach). It reuses the instruments; it does not re-measure.

| Dimension | Weight | Basis |
|---|---|---|
| Typography — ≤5 sizes, steps 1.15–3, heading ≥1.5× body, body ≥16px, 45–75ch, line-height 1.4–1.7 | 20 | measured |
| Spacing & rhythm — 2–4 padding tiers, ratio ≤6× (ours), ≤2 container caps | 15 | measured |
| Colour — ≤3 saturated, one accent (craft), zero contrast failures, accent on ≤2 element types | 15 | mixed |
| Hierarchy — one h1, no skipped levels, main/nav/footer, hero claim + action (craft) | 15 | mixed |
| Motion — one deliberate transition (craft), zero reduced-motion violations, durations 100–600ms | 10 | mixed |
| States & controls — targets ≥44px, fields labelled, focus-visible (craft) | 10 | mixed |
| Honesty — zero placeholder tells, zero unprovenanced statistics | 10 | measured |
| Weight & speed — ≤1500KB, JS ≤300KB, LCP ≤2500ms | 5 | measured |

## What "measured" and "craft" mean — read this part

**There is no dataset for "how many type sizes, colours or sections premium
sites use".** The only externally citable anchors in this score are the Core
Web Vitals thresholds, the WCAG criteria (contrast, targets, focus), Material's
motion duration tokens and Web Almanac layout usage. Everything else — five
type sizes, one accent, a 6× spacing tolerance, 100–600ms durations, the hero
shape — is craft calibration, ours. `measured` means an instrument produced the
number; it does not mean the threshold is an industry fact. The header line
always states the measured:craft weight split (85:15 on a local file). Do not
quote a dimension as fact when its basis says craft.

## The bands — our calibration, not an industry standard

- **≥85 — reads as professionally art-directed.** The measurable craft holds
  everywhere; what fails is named, and each name is a sentence a person can
  verify on the page.
- **60–84 — competent but plain.** Nothing is broken enough to call template,
  and the FAIL lines are the to-do list.
- **<60 — template-grade.** Multiple dimensions fail together; this is the
  range `triage` calls restyle-or-rebuild.

The mapping is a judgement this pack calibrates against its own sample and
fixtures (`scripts/test-design-score.mjs`). It is not derived from any survey
of awarded or premium sites, and it should be renegotiated in the open when it
mislabels a page everyone agrees on.

## What the score is not

A diagnostic, never a verdict. It cannot see the brand, the content's quality,
or whether the page does its job. It is never a substitution for looking at the
page — render it, at phone and desktop widths, before acting on any number.
Exit 0 on any successful score; exit 2 only on usage or IO errors. A score is
not a gate: nothing ships or blocks on it alone.
