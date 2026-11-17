# Visual standards

Constraints and reasoning only. Concrete values — colours, sizes, durations, radii — live in
`tokens/`. If you're about to write a hex code or a pixel value in here, it belongs in tokens
instead.

Each rule is labelled so nobody mistakes a house preference for a legal requirement.

- **Standard** — external requirement. Failing it is a real accessibility defect.
- **Policy** — our house rule. Stricter than the standard, or covering something it doesn't.
- **Heuristic** — a good default with legitimate exceptions.

---

## Contrast

**Standard.** Body text needs at least 4.5:1 against its background. Large text — roughly
24px and up, or 18.66px and up when bold — needs at least 3:1.

**Standard.** Non-text things that carry meaning need at least 3:1 against their
surroundings: control boundaries where the boundary is what identifies the control, icons
that convey state, chart series, focus indicators.

**Policy.** Decorative borders are exempt in the standard and we treat them the same way. A
1px divider at 1.2:1 is fine. A 1px border that is the only thing telling you an input exists
is not.

**Heuristic.** Aim for 7:1 on body text in light mode when the palette allows it. Reading
comfort is the constraint most often traded away for a softer grey.

## Focus

**Standard.** A keyboard-focused element must not be entirely hidden by other content.

**Policy.** Every interactive element gets a visible focus indicator that is not the same as
its hover state, and it survives on every background the element can appear on.

**Standard.** WCAG 2.2's minimum target size is 24 by 24 CSS pixels, with exceptions for
inline text links, spacing-equivalent targets and essential cases.

**Policy.** Our default is 44 by 44 for anything touch-reachable. That is stricter than the
standard and should be described as our rule, not as WCAG.

## Type

**Heuristic.** Product interfaces read best on a scale ratio between about 1.2 and 1.333.
Editorial and marketing pages can go up to 1.5. Below 1.2 the sizes stop being distinguishable.

**Heuristic.** Line height around 1.2 for headings, 1.5 for body. Long-form reading benefits
from more; dense data tables from less.

**Heuristic.** Measure — the width of a line of body text — sits between 45 and 75 characters.
Over 75 the eye loses its place returning to the margin. Under 45 the rhythm breaks.

**Policy.** The largest heading is at least 1.5 times the body size. Below that nothing leads the
page, and the measurement fails it as a hierarchy problem rather than a type problem.

**Policy.** Three to five sizes with distinct jobs, and a visible step between each — the
measurement fails a step under 1.15, because two near-identical sizes are noise rather than
hierarchy. A sixth size is almost always a hierarchy problem wearing a type problem's clothes.

## Space

**Policy.** Four-point base grid. Every gap in the system is a multiple of it.

**Heuristic.** Two distinct gaps per screen: tight inside a group, generous between groups.
The ratio between them matters more than the absolute values.

**Heuristic.** Space around an element signals its importance more reliably than colour does.
When something isn't landing, try giving it room before giving it an accent.

## Colour roles

**Policy.** Four roles, not a palette: surface, ink, muted ink, accent. Every element takes one,
unless a chosen style pack needs a role of its own — see `standards/inspiration.md`.

**Policy.** The accent belongs to the primary action. If three things on a screen are accented,
none of them is the primary action. The measurement allows up to three saturated colours before
failing — room for a dark UI colour and one state colour, not for three accents.

**Standard.** Colour never carries meaning alone. Error, success and required fields all need
a second signal — an icon, a label, a shape.

## Surface and elevation

**Heuristic.** Elevation reads as a change in lightness, not a drop shadow. Shadows are a
light-mode approximation of something that should mostly be done with surface values.

**Heuristic.** Avoid pure black and pure white as large fields. Both cause glare and halation
and they leave no room to go further in either direction. This is a comfort argument, not an
accessibility requirement, and should be described that way.

**Policy.** If a shadow is used, it comes from the token scale. Two ad-hoc shadow values on
one page is how a design system starts dying.

## Motion

**Policy.** Motion communicates state, causality, focus or hierarchy. If it does none of those,
remove it.

**Heuristic.** Micro-interactions sit in the low hundreds of milliseconds, larger movements
under half a second. Exits run shorter than entrances.

**Standard.** Honour `prefers-reduced-motion`. Reduce or remove movement, don't just make it
faster.

## The tell

The single most reliable sign that a page was generated rather than designed: decoration
applied to a broken hierarchy. A gradient hero over four equal-weight cards with no entry
point. Fix the hierarchy first and most "make it pop" requests disappear.
