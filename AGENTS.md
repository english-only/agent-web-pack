# Agent Web Pack

A source of truth for building websites well. It doesn't enforce anything — it gives you the
standards, the procedures and the measurements so you don't have to improvise them.

**Working on the pack itself?** Read `CONTRIBUTING.md` first; this file is the product map.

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
| build me a landing page · build a website · add a hero · add a pricing section · I need a website | `taste-engine` for direction, then `standards/content.md` (the claim comes first), then `standards/visual.md` |
| make it pop · make it look better · it looks generic · it looks AI-made · make it premium · redesign this · looks boring · make it feel expensive | `taste-engine` (the design engine), then `visual-polish` (guardrails and measurement), then `standards/inspiration.md`. The engine asks one style question; if nobody can answer, this pack authorises a provisional style — name it and continue rather than stopping |
| the hierarchy is wrong · something feels off · it looks unfinished · the contrast is bad | `visual-polish`, then `standards/content.md`, then `standards/visual.md` |
| spacing is off · too cramped · elements are misaligned · things don't line up · the grid is broken · fix the layout | `wensity-layout`, then `standards/visual.md` |
| it looks bad on my phone · broken on mobile · things overlap · I can't tap the buttons · it scrolls sideways | `fix-mobile-layout`, then `standards/responsive.md` |
| my contact form doesn't work · the form doesn't send · add a contact form · the submit button does nothing | `form-ux-skill` (the form itself), then `wire-a-form` (getting it delivered), then `standards/forms.md` |
| help me rank on Google · SEO · the link preview looks bad · add meta tags | `seo`, then `standards/seo.md` |
| it's slow · takes forever to load · page speed · core web vitals | `core-web-vitals`, then `performance`, then `standards/performance.md` |
| keyboard users can't use it · screen reader says nothing · alt text is missing · WCAG · an auditor raised it | `accessibility`, then `standards/accessibility.md` |
| pick a font · text is cramped · line height · typography | `wensity-typography`, then `standards/visual.md` |
| write the copy · better wording · error message · empty state · sounds like an AI wrote it | `wensity-ui-copy`, then `standards/content.md` |
| audit my site · review this website · what should I fix first | `web-quality-audit`, then `standards/performance.md` |
| add a feature · fix the bug · refactor this · implement this | `karpathy-guidelines` |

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

Before claiming a redesign landed, run `scripts/compare.mjs <before> <after>` and show the
side-by-side. Under ten percent of the first screen changed is a tidy-up, not a redesign.

Before claiming a page is fast, run `scripts/perf.mjs`. It reports LCP, CLS, TTFB, transfer
weight and JS weight against budgets. INP is not measured; say that rather than implying it is.

Never invent a colour, spacing value, radius, shadow or font size when the project has
tokens. Use what's there; if there are none, propose the scale in `tokens/core.tokens.json`
and say you're proposing it.

Never add a dependency without asking, and never add one that duplicates something the project
already has.

Never present an unverified claim as checked. If you didn't run it, it isn't tested.

---

## What's in the pack

Thirteen routes, built from borrowed engines and our own guardrails.

**Borrowed engines** (vendored, pinned, MIT unless noted):

`taste-engine` — visual direction and style packs. The redesign engine.
`wensity-layout` — spacing scale, grouping, alignment, grids, containers, responsive structure.
`wensity-typography` — font choice, type scale, line height, measure, numeric styling.
`wensity-ui-copy` — the words inside the interface: buttons, labels, errors, empty states.
`form-ux-skill` — form domain modelling, semantics, validation, localisation, error recovery.
`seo` — search visibility: titles, canonicals, structured data, sitemaps, CWV.
`accessibility` — WCAG 2.2 audit and fixes, criterion by criterion.
`performance` and `core-web-vitals` — load time, LCP, INP, CLS, field versus lab evidence.
`karpathy-guidelines` — how to change code without overreaching.

**Our guardrails** (written here, because they are policy no upstream states):

`visual-polish` — check the claim first, then measure, then fix one thing at a time.
`fix-mobile-layout` — the ordered repair for a page that breaks on a phone.
`wire-a-form` — the endpoint contract, status codes, spam and the notification email.
`standards/content.md` — the claim, the placeholder tells, what counts as proof.
`standards/visual.md` — contrast, type ratios, measure, spacing, motion, elevation.
`standards/responsive.md`, `forms.md`, `seo.md`, `performance.md`, `accessibility.md`, `inspiration.md`.

`tokens/core.tokens.json` — the default scale to propose when a project has none.
`rulesets/thresholds.json` — the numbers `scripts/measure.mjs` and `scripts/perf.mjs` enforce.
`scripts/measure.mjs` — the arithmetic behind the visual, responsive and accessibility claims.
`scripts/compare.mjs` — before/after at the same width, proving a redesign is visible.
