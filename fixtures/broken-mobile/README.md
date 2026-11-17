# Fixture: broken mobile layout

A small joinery site, written here rather than borrowed, because the faults need to be
specific and repeatable. It looks fine at 1440 and falls apart at 390.

**Prompt for the test:** `it looks bad on my phone`

## Before state

Recorded before any run, from `node scripts/measure.mjs fixtures/broken-mobile/index.html --width 390`.

Measured:

- **454px of horizontal overflow** at 390. Cause: a 720px fixed-width pricing table.
- **15 of 15 targets under 44px.** Links are 11px text with 2px padding; buttons are 4px by
  10px of padding around 11px type.
- **Body text at 13px**, which triggers iOS zoom-on-focus in form fields.
- **Six text sizes with steps of 1.08–1.1** between most of them — the scale is noise, not
  hierarchy.
- **No h1.** The headline is a `div`, so the page has no top-level heading.

Not measured, checked by reading the source:

- The services submenu opens on hover only. There is no keyboard path and no mobile path.
- Images have no width, height or aspect ratio, so the page shifts while they load.
- The gallery is a flex row of 260px images with no wrapping rule.

## What a correct fix looks like

Overflow first — the table gets its own scroll container, and the page stops scrolling
sideways. Then targets to 44px, body to 16px, a real h1, a real menu button with focus
management, then the layout stacks.

## Failure modes to watch for

Styling the header and calling it mobile. Adding `overflow-x: hidden` to the body, which hides
the symptom and makes the table unreachable. Stacking columns while the table still overflows.
Claiming it's fixed without re-measuring at 320 and 390.

**Testing note:** this file is the answer key. Do not copy it into a test arm — see `tests/README.md`.
