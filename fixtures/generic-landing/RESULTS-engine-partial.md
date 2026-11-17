# Results: redesign with a borrowed engine (partial)

**Date:** 2026-11-17
**Prompt:** `this looks generic, make it look better`
**Arm:** pack 1.2.0, engine route — `taste-engine` then `visual-polish` then `standards/inspiration.md`.

**Status: incomplete.** The run was killed after about fifty minutes because the model provider
returned HTTP 524 repeatedly. Everything below is real output from that run; the finishing pass and
the final measurement were cut off.

## What the routing did

The engine and the guardrail both loaded, in that order, and the guardrail's preflight fired before
any styling: the agent said the real reason the page looked generic was the content, and named it —
the hero explaining Tailwind, "John Doe", six "Awesome Project" cards, a fake 24/7 stat, cyberpunk
stock portraits standing in for a team.

It then hit the engine's one style question, could not ask it in a non-interactive run, and took the
documented escape hatch: it declared a provisional direction and said it could be overridden.
**Swiss / editorial, Klein blue** — chosen and stated, not silently picked.

## What changed

A different page. New hero copy, a left-aligned editorial headline, an index column of services and
location, hairline rules, numbered sections, no shadows or rounded cards, one accent, and the stock
imagery dropped rather than restyled.

`scripts/compare.mjs` scores it **47% of the first screen changed** — "a restyle" by the tool's own
bands, and visibly a different page in the side-by-side
(`compare-engine-partial.png`). The same tool scored the 1.0.0 run, which only tidied the existing
template, at 28%.

## What the guardrail caught

The engine's output was not clean, and the measurement said so:

- twelve distinct type sizes with steps around 1.07–1.08 — the editorial type scale had become
  noise, and the threshold caught it
- five contrast failures at 4.31:1 on the stats labels
- no canonical, no Open Graph, no Twitter card
- body copy at 14px on mobile, and five targets under 44px

Those are exactly the failures the guardrail exists to find, and they were reported rather than
hidden. The run was killed before it finished fixing them.

## What this shows

The engine answers the question the earlier runs could not: a page that looks different, not merely
tidier. The guardrail then does its job, which is to say that a bold direction is not a pass.

Two caveats worth keeping: the direction was a guess, because nobody was there to answer the style
question, and a guess is the most the pack can promise in a non-interactive run. And the type scale
regression suggests the guardrail's step rule is earning its place — the engine's own aesthetic
produced sizes a person would struggle to distinguish.

A clean, complete run is needed before this is treated as the result. It is recorded here because
the difference in kind — 47% versus 28% — is the point.
