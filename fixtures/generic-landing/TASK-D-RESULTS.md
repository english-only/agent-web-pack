# Task D — the visual spike

**Question:** does the pack's design layer turn the generic fixture into something that reads as
agency-made, and can it prove it?

**Result: yes on every measurable axis.** 39 broken thresholds → 0. 40% of the first screen
changed. 13 KB, no JavaScript, no images, LCP 52 ms.

## Evidence

| Check | Before | After |
|---|---|---|
| `measure --seo` failures | 39 (at 3 widths) | **0** |
| `design-score` (0–100) | 27 | **100** |
| `triage` (0–100, damage) | 84 → rebuild | 0 → repair |
| `compare` visibility | — | **40%** — "clearly restyled" |
| Distinct type sizes | 8, steps 1.11–1.14 | **4**, steps 1.23–1.73 |
| Tap targets under 44px | 11 of 15 | **0 of 10** |
| Contrast failures | 15–16 per width | **0** |
| `h1` count | 0 | **1**, no skipped levels |
| Placeholder tells | John Doe ×3, "Awesome Project" ×6 | **none** |
| Motion under reduced-motion | 16 animating | **0** |
| Page weight | 26 KB markup + Tailwind CDN | **13 KB total, 0 KB JS** |
| LCP / CLS | unmeasured | **52 ms / 0** |

Files: `after-spike.html`, `after-spike.DESIGN.md`, `compare-spike.png`.

The design score found two defects in my own spike before it was saved: the browser's default link
blue competing with the accent (two blues on actions, −4), and a hero claim that only worked once
the accent was confined to actions and inline links. 96 → 100 after both were fixed, which is the
diagnostic loop doing its job rather than a vanity number.

## What actually produced the delta

Four decisions, in order of impact:

1. **Content honesty first.** The page was 100% placeholder — six "Awesome Project 1" cards, two
   John Doe testimonials, 0/0/0 stats. The biggest visual improvement came from *deleting* the fake
   proof and writing copy that is true of the file, not from any styling. This confirms the pack's
   own thesis and is worth saying plainly: the redesign that looks most expensive is the one that
   stops lying.
2. **A design manifest before markup.** `DESIGN.md` fixed six tokens and nine components up front.
   Every value in the CSS traces to it. The lint gate forced: exactly one accent, 20/20 tokens
   consumed, contrast computed, and all six brief answers landing somewhere real.
3. **A 4-step type scale with real jumps.** Collapsing 8 near-identical sizes to 4 (13/16/24/41.6)
   is what makes the page read as designed rather than defaulted — the 1.06 and 1.12 steps were
   the tell.
4. **Serif display + system body, one accent, hairline rules instead of card shadows.** No web
   fonts, no images: the entire visual identity is typography and spacing.

## Honest limits of this spike

- **40%, not 60%.** The gate's "different page" band is ≥60%. This is "clearly restyled". The
  fixture's first screen is dominated by a large cloud image; the new page has no image at all, so
  the pixel-diff under-counts a change a person sees immediately. The image is the evidence; the
  number is a proxy that penalises removing content.
- **One page, not a route.** This proves the *design layer*, not the discovery module's question
  flow or the three-directions handoff — those were exercised only by their own gates.
- **No weak model ran this.** I wrote it. The spike proves the assets and gates are sufficient to
  produce the result; it does not prove a 30B model produces it unprompted. That is the A/B harness
  (Phase 6) and it remains unmeasured.
- **Two real instrument bugs found and fixed:** single-line elements (colophons, labels) were being
  measured as prose and failing the line-length check; and the `data-provenance` check counted
  script source as context load. Both were mine.
- **`example.com` was my own placeholder** and the measure flagged it — the checker working on the
  person using it, which is the point.

## What this settles for Phase 1

The asset set that matters is small: a manifest with six brief answers, four type sizes, seven
colour tokens, one accent, hairlines, and honest copy. Nothing in the 30-asset catalogue beyond
those was needed. Phase 1 should build exactly that — and not the other fifteen asset types — until
a weak model is measured failing at something specific.
