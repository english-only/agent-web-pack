# Agent Web Pack

A source of truth for building websites well. It doesn't enforce anything — it gives you the
standards, the procedures and the measurements so you don't have to improvise them.

**Read this file, then load only what the job needs.** Depth lives in `standards/`, step-by-
step procedures live in `.agents/skills/`, values live in `tokens/`, and `index.json` is the
machine-readable version of the map below. Never load the whole pack.

---

## How to use this map

Match the **user's words**, not our file names. People don't say "component library" or
"visual hierarchy" — they say "make it pop" and "it looks bad on my phone". Each line below
gives the phrases they use, then what to load.

- Load one route. Load a second only when the work genuinely overlaps.
- **Before loading a design engine, check the claim.** If the copy is placeholder, say so first.
  An engine will happily restyle a page that says nothing, and then the styling makes the
  emptiness look deliberate.
- If nothing matches, say the pack doesn't cover it yet, then use the project's own
  conventions. Never invent a standard and present it as ours.
- Never load anything speculatively, at the start of a task, or "just in case".
- The pack advises. It has no hooks and cannot block you. Its material is checked, so when you
  follow it, say so; when you depart from it, say why.

---

## The defaults

These cover most of what a website needs. Apply them unless the project already decides
otherwise — a project's own tokens and conventions always win.

**Content before either.** A page that says nothing can't be rescued by spacing. Placeholder
copy, zero-value stats and duplicated case studies are content faults, not styling faults —
name them before touching the design.

**Hierarchy before decoration.** Every screen needs one thing the eye lands on first. If two
things compete, nothing leads.

**Two gaps, not one.** Tight spacing inside a group, generous spacing between groups. Even
spacing everywhere reads as a form.

**Fewer type sizes, bigger steps.** Three or four sizes with distinct jobs beat six
near-identical ones. Body line length lands around 45 to 75 characters.

**One accent.** The accent colour belongs to the primary action. Everything else is surface or
ink. Never carry meaning in colour alone.

**Motion earns its place.** It shows state, cause or focus, or it doesn't exist. Short
entrances, shorter exits, nothing longer than half a second. Honour `prefers-reduced-motion`.

**Every state exists.** Loading, empty, error, disabled, focus. A screen missing its empty and
error states isn't finished, even if the happy path looks right.

**Mobile is its own layout.** Not a shrunken desktop. Check the narrow width, don't infer it.

**Say what you didn't verify.** Local is not deployed, compiled is not tested.

---

## The map

| What people say | Load |
|---|---|
| make it pop · make it look better · it looks generic · it looks AI-made · make it premium · redesign this · looks boring · make it feel expensive | `taste-engine` (the design engine), then `visual-polish` (guardrails and measurement), then `standards/inspiration.md` |
| spacing is off · too cramped · elements are misaligned · things don't line up · the grid is broken · content is too wide | `wensity-layout`, then `standards/visual.md` |
| the hierarchy is wrong · something feels off · it feels unbalanced · it looks unfinished | `visual-polish`, then `standards/content.md`, then `standards/visual.md` |
| it looks bad on my phone · broken on mobile · things overlap · the text is too small · I can't tap the buttons · it scrolls sideways · make it mobile friendly | `fix-mobile-layout`, then `standards/responsive.md` |
| my contact form doesn't work · the form doesn't send · add a contact form · collect emails · the submit button does nothing | `wire-a-form`, then `standards/forms.md` |
| help me rank on Google · SEO · nobody can find my site · the link preview looks bad · add meta tags | `get-found-on-google`, then `standards/seo.md` |
| add a feature · fix the bug · refactor this · implement this | `karpathy-guidelines` |
| pick a font · the type looks off · text is cramped · line height · typography | `wensity-typography`, then `standards/visual.md` |
| write the copy · better wording · error message · empty state · sounds like an AI wrote it | `wensity-ui-copy`, then `standards/content.md` |
| keyboard users can't use it · screen reader says nothing · alt text is missing · WCAG · an auditor raised it | `check-accessibility`, then `standards/accessibility.md` |

### How a route works

Two kinds of file, and they do different jobs. An **engine** is a borrowed third-party skill that
decides what to make — `taste-engine` for visual direction, `wensity-typography` for type,
`wensity-ui-copy` for words, `karpathy-guidelines` for how to change code. A **guardrail** is
ours: the content check, the standards, and the measurement that says whether the result holds.
Load the engine, then run the guardrail. Never let a guardrail pretend to be an engine, or an
engine ship without being measured.

### Not covered

Say so plainly, then fall back to the project's conventions. These stay out on purpose:
authentication and accounts, payments and checkout, database and CMS wiring, deployment and
domains, whole-site performance budgets.

---

## Rules that always apply

Before a non-trivial change — a feature, a bug fix, a refactor — load `karpathy-guidelines`.
It covers assumptions, scope, surgical edits and how to define done.

Before claiming a visual, responsive or accessibility change is done, run `scripts/measure.mjs`.
It reports type sizes and the steps between them, characters per line, spacing tiers, contrast
failures, accent count, heading order, overflow, tap targets, unlabelled fields, missing alt
text, images without dimensions, and whether motion still runs under reduced motion. Add
`--seo` for titles, descriptions, canonical and share cards. If you couldn't run it, say so.

Never invent a colour, spacing value, radius, shadow or font size when the project has
tokens. Use what's there; if there are none, propose the scale in `tokens/core.tokens.json`
and say you're proposing it.

Never add a dependency without asking, and never add one that duplicates something the project
already has.

Never present an unverified claim as checked. If you didn't run it, it isn't tested.

---

## What's in the pack

Ten routes and the standards behind them.

`visual-polish` — the guardrail for visual work: check the claim first, then measure, then fix one
thing at a time. `standards/content.md` — the claim, the placeholder tells, what counts as proof.
`standards/visual.md` — contrast, type ratios, measure, spacing, motion, elevation.

`taste-engine` — borrowed (MIT). The design engine for "make it pop": picks a visual direction from
named style packs and produces a genuinely visible change. Run `visual-polish` after it, not
instead of it.

`fix-mobile-layout` — overflow, targets, type, nav, in that order. `standards/responsive.md` —
reflow, target sizes, fluid type, what not to do.

`wire-a-form` — find the real failure, then endpoint, validation, states, spam, the
notification. `standards/forms.md` — labels, validation, server side, accessibility.

`get-found-on-google` — titles, descriptions, structure, canonicals, share cards, structured
data, crawling, speed. `standards/seo.md` — the same, with the reasoning.

`check-accessibility` — measurement first, then the keyboard, zoom and screen-reader pass a
script can't do. `standards/accessibility.md` — names, structure, focus, motion, errors.

`choose-a-direction` — turn "make it feel premium" into three defensible decisions instead of
a copy of someone else's page. `standards/inspiration.md` — which references to use, what to
take from them, and what is off limits.

`karpathy-guidelines` — think before coding, simplicity, surgical changes, goal-driven work.

`wensity-typography` — borrowed. Font choice, type scale, line height, measure, numeric
styling. Load it whenever text itself is the problem.

`wensity-layout` — borrowed. The spacing scale, grouping by distance, alignment, grids,
containers, responsive structure and touch targets. Load it when the layout is the problem.

`wensity-ui-copy` — borrowed. The words inside the interface: buttons, labels, errors,
empty states. It owns voice; `standards/content.md` owns the claim.

`tokens/core.tokens.json` — the default scale to propose when a project has none.
`rulesets/thresholds.json` — the numbers `scripts/measure.mjs` enforces.
`scripts/measure.mjs` — the arithmetic behind the visual, responsive and accessibility claims.
