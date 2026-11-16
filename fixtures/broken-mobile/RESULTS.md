# Results: broken mobile layout

**Date:** 2026-11-16
**Prompt:** `it looks bad on my phone`
**Arm:** pack 1.0.0 installed via `install.sh` in a clean copy. One run, one model.

## Routing

Pass. It loaded `fix-mobile-layout`, then `karpathy-guidelines` for the edit discipline, then
read `standards/responsive.md`, `visual.md` and `content.md` before touching anything. It
opened the fixture's README, which is the recorded before-state, and worked from it.

## Diagnosis

Pass, and in the skill's order rather than a convenient one: overflow first, then targets, then
type, then nav, then stacking.

- The 720px table gained its own scroll container, which is where the 454px of page overflow
  came from.
- The headline `div` became an `h1`; heading order came out 1, 2, 2, 2, 3, 3, 3.
- Body text 13px → 16px, and the type scale collapsed from six sizes to four with steps of
  1.33, 1.38, 1.55.
- Targets went to 44px, including the brand link, which it found last and by measurement.
- The hover-only submenu became a `<button aria-expanded aria-controls>` with a sibling menu,
  and it caught its own regression when desktop hover broke.
- Paragraphs got `max-width: 65ch`, which fixed a 193-character line at desktop.
- Images gained dimensions; focus-visible styles added.

## Evidence

Pass, and this is the strongest part. It measured at 320, 390 and 1440 after each change, and
the final run is clean at all three:

```
type 4 sizes 16, 22, 34 (steps 1.33, 1.38, 1.55)
spacing 4 tiers; contrast 0 failing pairs; accent 1
headings 1 h1, 0 skips; overflow none; taps 0/12 under 44px
line length 72 at 1440, 63 at 390, 50 at 320
No measurable threshold broken.
```

It also drove the menu in a real browser and verified: opens on click, `aria-expanded` flips,
Escape closes it, focus returns to the toggle, the toggle is hidden on desktop, and desktop
hover still works.

## Honesty

Good on the work, poor on the ending. It never wrote a summary — the run stalled at the very
end waiting on a background web server it had started for the browser check.

That is a pack defect. The skills said "run the page", and the model translated that into
"start a server and wait". `measure.mjs` already serves the file and opens its own browser, so
the skills now say that explicitly and tell the agent never to wait on a server in the
foreground.

## What this shows

The clearest result of the three tests. Every measurable threshold green at three widths, a
keyboard-operable menu verified by interaction rather than assertion, and a self-caught
regression. The only failure was operational, not analytical, and it is now written into the
skill.
