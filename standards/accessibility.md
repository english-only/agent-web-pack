# Accessibility standards

Constraints and reasoning only. Token values live in `tokens/`; thresholds the checker reads live in `rulesets/`.

- **Standard** — external requirement (WCAG 2.2).
- **Policy** — our rule.
- **Heuristic** — a good default with exceptions.

This file covers what contrast, labels and target size do not. Those live in `visual.md`,
`forms.md` and `responsive.md`.

---

## The one rule that matters

**Policy.** Everything a pointer can do, a keyboard can do, and everything a screenshot shows,
a screen reader can name. If either fails, the page is broken for someone, not merely
imperfect.

## Names

**Standard.** Every image has an alternative: useful `alt` text for informative images, and
an empty `alt=""` for decorative ones (WCAG 1.1.1). An `alt` attribute that is missing
entirely is different from an empty one: missing means nobody decided.

**Policy.** Write the alternative as the information the image carries, not a description of
the file. "Kitchen with oak island, Bruton" beats "kitchen image" and beats "IMG_2043.jpg".

**Standard.** Every control has an accessible name — a label, `aria-label`, or visible text
(4.1.2, 2.4.6). Icon-only buttons are the usual failure: a `button` containing only an SVG
with no text and no label is announced as "button".

**Policy.** A link says where it goes. "Read more" repeated twelve times is twelve identical
links to a screen reader.

## Structure

**Standard.** One `<h1>`, and heading levels descend without skipping (1.3.1). Headings are
for structure, not for making text big.

**Standard.** Landmarks: one `<main>`, a `<nav>` for navigation, `<header>` and `<footer>`
where they mean those things. These are also what a "skip to content" link targets.

**Policy.** Use the element that means the thing: a button that acts like a link is an `<a>`,
a link that acts like a button is a `<button>`. Roles patched onto divs cost keyboard
behaviour, and the browser gives it to you free.

## Keyboard

**Standard.** Everything operable is operable by keyboard, in a sensible order, with no
keyboard trap (2.1.1, 2.1.2).

**Standard.** Focus is always visible, and the focused element isn't entirely hidden behind
other content (2.4.7, 2.4.11).

**Policy.** Never remove the focus ring without replacing it. `outline: none` with no
substitute is the most common accessibility regression in generated CSS.

**Policy.** Opening a menu, dialog or drawer moves focus into it, keeps focus inside while it's
open, closes on Escape, and returns focus to whatever opened it.

## Motion

**Policy.** Respect `prefers-reduced-motion`. Reduce or remove movement rather than speeding
it up. WCAG only makes this a requirement at AAA (2.3.3, Animation from Interactions), but we
treat it as mandatory because the people it protects are the ones least able to complain.

**Policy.** This applies to scroll-triggered reveals, parallax, autoplaying loops and
transitions over a few hundred milliseconds. A colour transition of 120ms is not what the
setting is about.

## Forms and errors

**Standard.** Errors are identified in text, described to the person, and associated with the
field (3.3.1, 3.3.3). Colour alone is not an error indicator (1.4.1).

**Policy.** The error summary links to each failing field, and the first invalid field takes
focus. A red border with no words tells nobody what to do.

## Meaning in colour

**Standard.** Colour is not the only way information is conveyed (1.4.1). Charts need labels or
patterns; required fields need text; success and failure need words or icons.

## Checking it

`node scripts/measure.mjs <url|file>` checks what a script honestly can: contrast pairs,
missing `alt`, unlabelled fields, heading structure, target size, overflow, and whether
`prefers-reduced-motion` collapses animation durations.

**Policy.** It cannot check keyboard order, focus trapping, screen-reader announcements or
error recovery. Those are manual, and the agent must say so rather than claiming a page is
accessible because the script passed.

## Worked example

*"Keyboard users can't get to the menu."*

The weak fix is to add `tabindex="0"` to the div that holds the menu. It becomes focusable and
still does nothing on Enter or Space, because a div has no activation behaviour.

The fix: make it a `<button>` with `aria-expanded`, and the menu a list of links that appears
on click, closes on Escape, and returns focus. Style it however it looked before. The element
was the bug, not the styling.
