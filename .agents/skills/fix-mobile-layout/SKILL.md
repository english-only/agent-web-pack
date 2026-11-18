---
name: fix-mobile-layout
description: Use when a site looks wrong on a phone — "it looks bad on mobile", "it's broken on my phone", "things overlap", "the text is too small", "I can't tap the buttons", "it scrolls sideways", "it's fine on desktop but not on mobile" — or before shipping any page that has only been checked at desktop width.
license: MIT
metadata:
  pack: agent-web-pack
  version: "1.2.0"
---

# Fix a mobile layout

A phone layout is its own layout. Stacking the desktop columns is the last step, not the
first, and doing it first is why the page still scrolls sideways when you're done.

## Measure before you look

Run the measurement script against the page at a narrow width:

```
node scripts/measure.mjs <url|file> --width 390
node scripts/measure.mjs <url|file> --width 320
```

It serves the file itself, so there is no server to start and nothing to wait on.

It reports the numbers you'd otherwise guess at: horizontal overflow in pixels, every target
under 44px, the distinct text sizes, and any text that fails contrast at that width. If you
can't run it, say so — but don't claim a layout is responsive without it.

## Fix in this order

**Overflow first.** Find the element wider than the viewport. Usual culprits: a fixed width in
pixels, a long unbroken string such as a URL or an email, an absolutely positioned decoration,
a grid that won't collapse, an image without `max-width: 100%`. The page body must never
scroll sideways. If a table or a map genuinely needs two dimensions, let it scroll inside its
own container.

**Targets second.** Anything a thumb must hit gets 44 by 44. Inline links inside a sentence
are the exception — they're read, not aimed at. Space between targets counts as much as size.

**Type third.** Body text at 16px minimum. Below that, iOS zooms the page when a field is
focused and the layout jumps. Check that headings still fit at 320px without breaking mid-word.

**Navigation fourth.** A menu must open by keyboard, close on Escape, trap focus while open,
and return focus to the trigger. A hover-only menu has no mobile behaviour at all.

**Stacking last.** One column, in reading order, with the same spacing rhythm as desktop:
tight inside a group, generous between groups.

## What not to do

Don't hide content on mobile. A section removed on small screens is a section mobile users
don't get, and search engines index mobile first.

Don't disable zoom with `maximum-scale=1` or `user-scalable=no`. Both break pinch-zoom for
anyone who needs it, and both fail WCAG.

Don't fix overflow with `overflow-x: hidden` on the body. It hides the symptom and makes the
content unreachable.

## Worked example

*"It looks bad on my phone."*

Measurement says: 390px viewport, 62px of horizontal overflow, 21 of 31 targets under 44px,
body text at 14px.

The weak fix is a media query that stacks the feature cards. The page still scrolls sideways,
because the thing overflowing isn't the cards — it's a pricing table with a fixed 480px width
further down.

The fix, in order: the table gets its own horizontal scroll container and the page stops
overflowing; buttons and nav links get padding to 44px; body rises to 16px; the nav collapses
behind a proper button with focus management; and only then the cards stack.

Re-measure at 320 and 390. Both should report zero overflow and zero undersized targets
before you say it's fixed.

## When to stop

Stop when the measurement is clean at 320, 390 and 1440, the page reads in a sensible order, and
nothing important is hidden. If a number is still failing and you can't fix it, say which one
and why rather than calling it done.

When you are done, prove nothing else changed: `node scripts/compare.mjs <before> <after> --route repair`.
