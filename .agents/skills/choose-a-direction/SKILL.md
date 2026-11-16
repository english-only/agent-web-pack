---
name: choose-a-direction
description: Use when someone asks for a direction rather than a fix — "make it look like this", "I want it to feel premium", "give me some ideas", "what should this look like", "can we make it more editorial / more modern / more like Linear", or when a page is technically fine and nobody knows what it should be. Turns references into decisions rather than copies.
license: MIT
metadata:
  pack: agent-web-pack
  version: "1.0.0"
---

# Choose a direction

"Make it look premium" is not a direction. A direction is three or four decisions you can
state, defend, and then build with the project's own tokens.

## Before you look at anything

Answer these in a sentence each. If you can't, the problem isn't visual yet.

Who is this for, and what should they do? What register does the audience expect — plain,
editorial, technical, warm, institutional? What already exists in the brand that has to survive
— a colour, a typeface, a logo, a photograph?

## Then, and only then, look at references

If a design-reference MCP is installed (INSPO, A1 Gallery, Made Good Designs), search it for
the register and the job — "technical landing page", "editorial portfolio", "calm healthcare" —
not for "nice". If none is installed, work from `standards/inspiration.md` and from what the
project already has; say that you did.

**Three references, maximum.** For each one, write what you are taking and what you are not:
the space around the hero, the type step, the single accent — not the palette, not the images,
not the words.

## What you're allowed to take

Composition: where the eye lands, how many things compete, how much space surrounds the
dominant element.

Rhythm: the ratio between the tight gap and the generous gap, the number of type sizes.

Discipline: how often the accent appears, how restrained the motion is, how much is left out.

## What you're not

The palette, unless it's yours. The photography, ever. The copy. The layout wholesale. The
gradient. The illustrations. Anything you'd have to licence.

## Then build, and measure

Translate the decisions into the project's tokens — or, if there are none, the pack's
`tokens/core.tokens.json`, said out loud as a proposal.

Then run:

```
node scripts/measure.mjs <url|file>
```

The test of a good direction is that it survives measurement: one dominant element, two
spacing tiers, three to five type sizes with visible steps, one accent. If the reference felt
calm because of space but your rebuild is only dark, the measurement will show it.

## Worked example

*"Make it feel more premium."*

The weak response: a serif, gold, a drop shadow, and `letter-spacing: 0.2em` on everything.

The useful response: "premium" here means the page trusts the visitor with space and stops
shouting. So: one claim per screen, roughly double the vertical space around the hero, the
accent reduced to a single element, the type scale reduced from six sizes to four with a clear
step, and no shadow anywhere. Measurable, reversible, and it doesn't depend on a gold hex.

## When to stop

Stop when you can state the direction in three sentences and the measurement reflects it. If
you can't describe the direction without pointing at a screenshot, you have a copy, not a
direction.
