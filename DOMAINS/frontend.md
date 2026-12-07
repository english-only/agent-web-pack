---
name: frontend
summary: Building, restyling and repairing the visible page — direction, layout, type, motion, responsiveness.
assets:
  - data/aria-roles
budgetBytes: 20000
routes:
  - build-page
  - redesign
  - polish-defect
  - layout-spacing
  - mobile-broken
  - typography
  - accessibility
---

# Frontend

## When to use

The request lands on a page the person will look at: "build me a landing page",
"make it pop", "the spacing is off", "it's broken on my phone", "text is
cramped", "keyboard users can't use it". One card per task; a second only on
explicit overlap.

## What to load

- The route's engine from the `AGENTS.md` map — `taste-engine` by default for
  visual direction; `wensity-layout`/`wensity-typography` for layout and type.
- The matching `standards/*.md`: content before styling, then visual,
  responsive, accessibility as the route names them.
- Assets on demand, only what the route names: `data/aria-roles` when authoring
  widget markup, focus handling or role-based checks — role names and
  superclass chains come from the WAI-ARIA 1.2 tables, not memory.

## What to check

- `node scripts/measure.mjs <file|url>` at the widths you changed (320, 390,
  1440); `--seo` on pages that will be indexed or shared.
- A redesign is proven with `node scripts/compare.mjs <before> <after>` — under
  35% changed is a tidy-up, not a redesign.
- Content first: placeholder tells and invented proof are faults, not style.
- Hierarchy before decoration, one accent, every state exists, contrast AA,
  `prefers-reduced-motion` honoured.

## Failure modes

- Restyling placeholder copy until the page looks finished while it says
  nothing.
- The eye has no entry point: two things compete, nothing leads.
- The phone gets the desktop shrunk: sideways scroll, targets under 44px,
  body text under 16px.
- `outline: none` with no replacement; meaning carried by colour alone.
- Hover-only affordances with no keyboard or touch path.
- Declaring a tidy-up "done" without the compare image.
