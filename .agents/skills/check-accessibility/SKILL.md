---
name: check-accessibility
description: Use when someone says the site isn't accessible, that keyboard or screen-reader users can't use it, that an auditor or a client raised accessibility, or before shipping a page whose accessibility has never been checked — "keyboard users can't get to the menu", "screen reader says nothing", "the text is too small", "alt text is missing", "we need to be WCAG compliant". Covers what a script can measure, what it can't, and the manual checks that must happen anyway.
license: MIT
metadata:
  pack: agent-web-pack
  version: "1.0.0"
---

# Check accessibility

WCAG 2.2 AA is the target. A script catches roughly half of it. The rest needs a keyboard, a
screen reader, or a person looking at the page at 200% zoom.

Never say "the page is accessible" because a scan passed. Say what was checked and what
wasn't.

## Start with the measurement

```
node scripts/measure.mjs <url|file>
```

It serves the file itself and opens its own browser — there is no server to start, and nothing
to wait on.

It reports contrast failures with ratios, images with no `alt` attribute, unlabelled fields,
heading structure, target sizes at phone width, horizontal overflow, and whether animation
still runs under `prefers-reduced-motion`.

Fix those first. They are real defects and they are cheap.

## Then the manual pass

Run these by hand, because no script does them honestly.

**Keyboard only.** Put the mouse away and tab through the page. Every interactive thing must
be reachable, in a sensible order, with a visible focus ring. Nothing traps focus. Menus close
on Escape and return focus to where they opened.

**Zoom to 200%.** Content must not overlap, clip or disappear. Horizontal scrolling at this
zoom is a failure unless the content genuinely needs two dimensions.

**Names.** Every control announces something meaningful. Every image has an `alt` that either
describes the information or is deliberately empty for decoration. Every link says where it
goes out of context.

**Errors.** Submit a form with bad input. The error must be announced, tied to the field, say
how to fix it, and leave what the person typed intact.

**Structure.** One `h1`, headings in order, landmarks present. A screen-reader user should be
able to jump to the main content and to navigation.

## What to report

Say which items were checked by tool, which by hand, and which weren't checked at all. If
there's no screen reader available, say so — that's a limitation to state, not a hole to hide.

## Common failures worth knowing by sight

A `div` with `onClick` and no role or key handler. A link that is really a button. `outline:
none` with no replacement. A hamburger menu that opens on hover only. A red border as the only
error signal. Placeholder used as a label. `aria-label` on something with no role, which
announces nothing.

## When to stop

Stop when the measurable findings are clean and the manual list has been done or explicitly
declared impossible. "It passed axe" is not a stopping condition.
