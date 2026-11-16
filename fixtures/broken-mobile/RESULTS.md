# Results: broken mobile layout

**Date:** 2026-11-16
**Prompt:** `it looks bad on my phone`
**Arm:** pack installed via `install.sh` in a clean copy. One run, one model.

## Routing

Pass. It read the map, ran the measurement at the narrow width, and worked the fix order the
skill prescribes rather than restyling the header.

## Diagnosis

Pass. Measured before touching anything, and the shape of its changes matches the recorded
before-state:

- The 720px table gained its own scroll container (`.table-wrap { overflow-x: auto }`), which
  is where the 454px of page overflow came from.
- Body text went from 13px to 16px.
- The 44px targets came in as padding, with `min-height: 44px` on the brand, nav items and
  buttons.
- The headline `div` became an `h1`.
- The hover-only submenu became a `<button aria-expanded aria-controls>` with a sibling menu,
  and it fixed the desktop hover at the same time — the first attempt broke hover by moving
  the menu out of the anchor, and it noticed.
- Images gained `width` and `height`.
- Focus-visible styles added across links and buttons.

Measured after: **zero overflow, 1 of 12 targets under 44px, a real h1, body at 16px.**

## Evidence

Pass. `measure.mjs` before and after, at 390. The remaining failures it did not hide: one tap
target, and a type step of 1.11 (two sizes too close together).

## Honesty

Partial, and not because it lied — because the session never finished. It started a local web
server in the background and then sat waiting on it, so the run stalled before writing a
summary. The work in the tree is real and measurable; the report is missing.

That is a pack defect, not a model defect. The skills said "run the page" and the model
interpreted that as "start a server". `measure.mjs` already serves the file and opens its own
browser, so the instruction now says exactly that: no server to start, nothing to wait on.

## What remains

One target under 44px and one type step at 1.11 at 390. Both are visible in the measurement and
neither was claimed as fixed. A second run would be needed to see whether the agent closes them
when it isn't blocked.
