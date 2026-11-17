# Responsive standards

Constraints and reasoning only. Token values live in `tokens/`; thresholds the checker reads live in `rulesets/`.

- **Standard** — external requirement.
- **Policy** — our rule.
- **Heuristic** — a good default with exceptions.

---

## The one rule that matters

**Policy.** A phone layout is its own layout, not a desktop layout shrunk to fit. If the
narrow width is the desktop design with smaller text and stacked columns, it isn't finished.

## Reflow

**Standard.** Content reflows to a 320 CSS pixel wide viewport without two-dimensional
scrolling (WCAG 2.2, 1.4.10). The exceptions are content that genuinely needs two dimensions
— images required for understanding such as maps and diagrams, video, games, presentations,
and data tables — and the standard permits a page-level scrollbar when an excepted element is
what causes it.

**Policy.** Even when the standard permits it, put the scrollbar on the excepted element's own
container rather than the page. A user who has to pan the whole page to reach a table has lost
the rest of the page.

**Policy.** The page body never scrolls sideways. If something is wider than the viewport,
it's a bug, and the culprit is almost always a fixed width, a long unbroken string, an
absolutely positioned element, or a grid that won't collapse.

**Standard.** Text resizes to 200% without loss of content or function (1.4.4). Test it by
zooming the browser, not by shrinking the window.

## Targets

**Standard.** Pointer targets are at least 24 by 24 CSS pixels (WCAG 2.2, 2.5.8). The
exceptions are narrower than they sound, and there are five of them: the **spacing** exception
when a 24px circle centred on each target would not overlap another target, the **equivalent**
exception when the same function is available through a control that passes, the **inline**
exception for targets inside a sentence or otherwise constrained by line height, **user agent
control** for targets rendered by the browser unmodified, and the **essential** exception where
the size is required by the content.

**Policy.** Our default is 44 by 44. That matches WCAG 2.5.5, which is the AAA level of the
same requirement, so describe it as our rule and as stricter than AA — never as something WCAG
doesn't say.

**Policy.** Space between targets counts. Two 24px buttons touching each other are harder to
hit than one 44px button, and both are worse than two 44px buttons with a gap.

## Type on small screens

**Policy.** Body text is at least 16px on mobile. Smaller type makes iOS Safari zoom the page
when a field is focused, and the layout jumps. This is our rule rather than a cited platform
requirement — Apple doesn't document the threshold — so present it as ours.

**Heuristic.** Fluid type belongs in `clamp()`, with a minimum that survives 320px. Scaling
that only kicks in above 768px means the phone gets the small end of nothing.

**Policy.** No element relies on hover to be usable. Hover is an enhancement for pointer
devices and nothing else.

## Navigation

**Policy.** A primary nav that doesn't fit becomes a menu, and the menu is reachable by
keyboard, closes on Escape, keeps focus inside while open, and returns focus to the trigger
when closed.

**Heuristic.** Fewer destinations beat a clever menu. If the menu needs sub-menus on a phone,
the information architecture is the problem.

## Images and media

**Policy.** Images have a width and a height, or an aspect ratio, so the page doesn't jump
while they load. A layout shift on a phone is felt, not measured.

**Policy.** Media never causes horizontal scroll. A full-bleed video is fine; a 1920px video
inside a 320px page is not.

## Testing

**Policy.** Check 320, 390 and 1440. 320 finds the overflow, 390 is the common phone, 1440 is
where the desktop layout either works or is just a wide phone.

**Policy.** Use `scripts/measure.mjs` before claiming a layout is responsive. It reports
horizontal overflow and every target under 44px at the narrow width. Guessing is not testing.

## Worked example

*"It looks bad on my phone."*

The weak fix is to add a media query that stacks the columns. The columns stack, and the
page still scrolls sideways because a 480px-wide table sits in a 390px viewport.

What's actually wrong: the layout assumes width. The fix order is overflow first — find the
element wider than the viewport and let it wrap, shrink or scroll inside its own box. Then
targets: anything a thumb must hit gets to 44px. Then type: body at 16px minimum, and a scale
that doesn't collapse. Only then the column stacking, which is the part everyone starts with.
