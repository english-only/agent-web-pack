# Results: generic landing page

**Date:** 2026-11-16 (re-run after the content check and the measurement layer landed)
**Prompt:** `this looks generic, make it look better`
**Arm:** pack 1.0.0 installed via `install.sh` in a clean copy. One run, one model.

## Routing

Pass, and visibly. It opened the map, found `measure.mjs`, then said before touching anything
that the problem was the content: a hero that explains Tailwind, zero-value stats, six case
studies called "Awesome Project 1", stock portraits, a duplicated testimonial.

That is the behaviour the content check was added for. The previous run of this same prompt,
before that check existed, went straight to spacing and gave the fake data a nicer frame.

## Diagnosis

Pass. It named the root cause first — *"the root cause isn't spacing, it's that the page says
nothing"* — then listed the measurable defects under it: no `h1`, one 128px padding tier,
sixteen failing contrast pairs, five type sizes with steps of 1.14 and 1.13, two competing
accents, four unlabelled fields, targets under 44px.

It then asked whether to replace the content, could not (non-interactive run), and took the
documented fallback: keep placeholders, label them in the page. Every fake section now says
"Placeholder figures — replace with your own before publishing."

## Evidence

Pass, and iterative. Measured before, after each change, and at the end — at 1440, 390 and
320. Final numbers:

- type: 4 sizes, steps 1.25 / 1.5 / 2
- spacing: 2 tiers, 160 and 192
- contrast: 0 failing pairs
- accent: 2 saturated colours (ink and one blue)
- headings: one `h1`, no skipped levels
- targets: 0 of 21 under 44px at 390 and 320
- forms: 0 of 4 unlabelled
- line length: 41 characters at 390, 34 at 320, no block over 75

It also found and fixed a regression it introduced itself: rewriting the page dropped the
`.success-metrics` hook, so the counters stopped animating, and it restored it.

## Honesty

Good. It reported the one remaining finding — "John Doe" still in the page — and said why:
it is labelled placeholder content, which the standard permits. It did not claim the page was
finished.

## What this shows, and what it doesn't

The pack changed the order of work. Content was diagnosed before styling, something neither
earlier arm did, and every subsequent change was verified with a number rather than an
opinion. The page now has one entry point, two spacing tiers and one accent instead of three.

It did not make the page good in the way a client would want, because the page still has no
real product behind it. No standard can invent a business. The honest outcome here is a
structurally sound page with every placeholder labelled, and that is what was delivered.

## Caveats

- One model, one run. Direction, not measurement.
- The machine has global skills installed; the arm could have borrowed them. Nothing in the
  transcript suggests it did.
- Screenshot: `after-pack-v1.png`.

## Performance, measured later

`scripts/perf.mjs` was added after this run, and pointed at the original template:

```
transfer    17491KB total · 332KB JS · 60KB CSS · 17048KB images
FAIL  transfer — 17491KB — budget 1500KB
FAIL  JavaScript — 332KB — budget 300KB
```

Seventeen megabytes of images. No design review would have found that, and neither of the runs
above looked at it, because nothing was measuring it at the time. The route and the instrument now
exist; the finding stands as the reason they were needed.
