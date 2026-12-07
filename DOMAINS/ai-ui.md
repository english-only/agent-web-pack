---
name: ai-ui
summary: Steering the borrowed design engines — when they run, what overrules them, and how the choice stays honest.
assets: []
budgetBytes: 0
routes:
  - build-page
  - redesign
  - ui-copy
---

# AI UI

## When to use

Any visual or written output produced through a borrowed engine — taste-engine
for direction, wensity skills for type, layout and copy — so the pack decides
where the engine's judgement ends and the guardrail begins.

## What to load

- `standards/inspiration.md`: the ladder — safety and accessibility → what the
  person asked for → the project's own tokens → the style pack → the engine's
  defaults.
- The `AGENTS.md` route map, and the engine named by the route. Other engines
  on the machine are opt-in: only when the person names them.

## What to check

- The engine asks one style question. Nobody can answer → this pack
  authorises a provisional, reversible style: name it, continue, never
  fabricate an answer or stall.
- Content is checked before the style question — an engine will happily
  restyle a page that says nothing.
- State which engine you used, so the result is reproducible.
- Whatever the engine decides, `standards/content.md` and `measure.mjs` still
  apply; extra style-pack roles still clear contrast minimums.

## Failure modes

- Two owners for one decision: the engine's SEO module and `standards/seo.md`
  both setting the title.
- Copying a layout wholesale instead of taking its decisions.
- "Modern" as a direction — it means nothing.
- A style pack's whim overriding the project's own non-negotiable system.
- Skipping the guardrail because the engine produced something confident.
