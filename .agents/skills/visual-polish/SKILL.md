---
name: visual-polish
description: Use when someone names a visual defect on an existing page — "the hierarchy is wrong", "something feels off", "it looks unfinished", "the contrast is bad", "it's hard to read" — and you need to check the claim before styling, then measure, then fix the one thing that is actually broken. This is the guardrail half of visual work rather than the design engine. When the request is for a visible change of look rather than a named defect, load the design engine first and run this afterwards.
license: MIT
metadata:
  pack: agent-web-pack
  version: "1.2.1"
---

# Visual polish

A visual defect is a report that something isn't doing its job. Your job is to work out which
job — and to check the page makes a claim before you spend any effort making that claim look
better.

If the request is for a new look rather than a named defect, this is the second half of that job. A design engine chooses the direction and produces the visible change; this checks
whether the content deserves the frame, and measures whether the result holds. Do not use this
alone to answer a redesign request: removing a shadow and adding space is not what was asked
for.

## Check the claim before the styling

Read the page as a stranger would. Four questions; if any answer is no, styling is premature.

What is this for, and who is it for? If the headline is the product's own name, or a phrase
that could belong to any product in the category, there is no claim yet.

Is the copy real? A framework name in the hero, "Lorem ipsum", "Awesome Project 1", "John
Doe", or a description of the technology rather than the offer all mean nobody has written
this page yet.

Is the proof real? Zero clients, zero projects, three identical testimonials, "24/7 support"
with nothing behind it.

Would this convince someone who has never heard of the thing?

If the content is placeholder, say so and fix it or ask for it. Never restyle placeholder
content — spacing and borders make fake data look deliberate, which is worse than leaving it
obviously unfinished. If real content isn't available, remove the empty proof section instead
of dressing it.

`standards/content.md` holds the detail: the placeholder tells, what counts as proof, and
what to do when there's nothing to say yet. Read it before writing any copy.

## Diagnose before you decorate

Look at the rendered page — run it. Do not reason about the design from source code alone.

Then get the numbers, because most of what you're about to judge has a number behind it:

```
node scripts/measure.mjs <url|file>
```

It serves the file itself — do not start a separate web server for this, and never wait on one
in the foreground. If you do need a browser, the script opens its own headless one.

It reports the distinct type sizes and the steps between them, the characters per line, how
many distinct section paddings the page uses, every failing contrast pair with its ratio, how
many saturated colours are acting as accents, and the heading structure. If you can't run it,
say so — "looks better to me" is not a measurement.

Then check four things in this order. The first one that's broken is the fix; the ones after
it are noise.

**Hierarchy.** Is there one thing the eye lands on first? If every element carries the same
size, weight and contrast, nothing leads, and no gradient will fix that.

**Space.** Is there anywhere to rest? Equal spacing everywhere reads as a form, not a page.
Rhythm needs at least two distinct gaps: tight inside a group, generous between groups.

**Contrast.** Is importance carried by size and weight, or only by colour? Colour-only
emphasis collapses in dark mode and disappears for colour-blind readers.

**Type.** Is the scale doing work? Three sizes with distinct jobs beat six near-identical
ones.

Only after all four is the request actually decoration — a shadow, a gradient, an
illustration. Decoration on a broken hierarchy is the most common reason a page reads as
AI-made.

## The failure modes

These are the shapes generated pages collapse into. If you're reaching for one, stop.

Centred hero with three equal cards and every heading the same weight. Gradient background
with floating rounded cards. Pills on every interactive element. One accent colour used on
three competing things. Motion on everything, so nothing reads as important. Emoji standing
in for iconography. Glassmorphism as a default rather than a decision.

## What to change

Fix one thing, then show it. Address the highest broken question and leave the rest alone.

For hierarchy, make one element clearly dominant — a size step, weight, and more space
around it — then remove whatever competes with it. Deleting a section is usually the
strongest polish available.

For space, introduce two gaps instead of one.

For contrast, let the accent belong to a single thing, normally the primary action.
Everything else becomes surface or ink.

For type, use fewer sizes with bigger steps between them. Read `standards/visual.md` for the
exact ratios and the measure — don't guess a threshold.

Before you pick any value, read `standards/visual.md`. It holds the contrast minimums, type
ratios, spacing rules and what counts as a standard versus a house preference. Take the
values themselves from the project's tokens.

Take every value from the project's tokens. If the project has none, propose a small scale
and say clearly that you're proposing it.

## Worked example

*"This landing page looks generic."*

The weak fix is to add a gradient, a glow and a glass card. That decorates a hierarchy
problem.

What's actually wrong: every section is centred, every heading is the same size, and three
feature cards sit in a row at equal weight. The page has no entry point.

The fix, in order: left-align the hero and give the headline one clear size step up. Cut the
third feature card rather than shrinking all three to fit. Add a large gap between sections
and a tight one inside each. Move the accent off the card borders and onto the single
primary button.

Nothing was added. Two things were removed and one was enlarged. That reads as designed.

## When to stop

Stop when the page has an obvious entry point and somewhere to rest. Past that point "more"
is usually taste rather than a defect — say so plainly instead of adding effects to seem
responsive.

Before claiming the change done, check the page once more for placeholder tells and invented
proof. They are faults to fix, not a style to preserve, and a redesign may not be claimed
done while they remain. Only the person's explicit decision to keep the copy closes them:
record it as a declined failure and still show it. "Out of redesign scope" does not make a
fake proof go away. `AGENTS.md` states this as an always-loaded rule; this step is where the
redesign route reads it.

After changing anything, render it again and look. Never claim it looks better without
looking.
