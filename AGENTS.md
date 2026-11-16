# Agent Web Pack

A source of truth for building websites well. It doesn't enforce anything — it gives you
the standards, the decisions and the failure modes so you don't have to improvise them.

**Read this file, then load only what the job needs.** Depth lives in `standards/`, step-by-
step procedures live in `.agents/skills/`, and concrete values live in `tokens/`. Never load
the whole pack.

---

## How to use this map

Match the **user's words**, not our file names. People don't say "component library" or
"visual hierarchy" — they say "make it pop" and "it looks bad on my phone". Each line below
gives the phrases they use, then what to load.

- Load one thing. Load a second only when the work genuinely overlaps.
- If nothing matches, say the pack doesn't cover it yet, then use the project's own
  conventions. Never invent a standard and present it as ours.
- Never load anything speculatively, at the start of a task, or "just in case".
- The pack advises. It has no hooks and cannot block you. Its material is checked, so when
  you follow it, say so; when you depart from it, say why.

---

## The defaults

These cover most of what a website needs. Apply them unless the project already decides
otherwise — a project's own tokens and conventions always win.

**Hierarchy before decoration.** Every screen needs one thing the eye lands on first. If two
things compete, nothing leads. Fix that before adding shadows, gradients or glow.

**Content before either.** A page that says nothing can't be rescued by spacing. Placeholder
copy, zero-value stats and duplicated case studies are content faults, not styling faults —
name them before touching the design.

**Two gaps, not one.** Tight spacing inside a group, generous spacing between groups. Even
spacing everywhere reads as a form.

**Fewer type sizes, bigger steps.** Three sizes with distinct jobs beat six near-identical
ones. Body line length lands around 45 to 75 characters.

**One accent.** Let the accent colour belong to the primary action. Everything else is
surface or ink. Never carry meaning in colour alone.

**Motion earns its place.** It shows state, cause or focus, or it doesn't exist. Short
entrances, shorter exits, nothing longer than half a second. Honour
`prefers-reduced-motion`.

**Every state exists.** Loading, empty, error, disabled, focus. A screen missing its empty
and error states isn't finished, even if the happy path looks right.

**Mobile is its own layout.** Not a shrunken desktop. Check the narrow width, don't infer it.

**Say what you didn't verify.** Local is not deployed, compiled is not tested.

---

## The map

### Look and feel

| What people say | Load |
|---|---|
| make it pop · make it look better · make it look professional · make it more modern · it looks generic · it looks AI-made · it feels flat · it needs more personality · make it cleaner · make it less busy · it looks cheap | skill `visual-polish`, then `standards/content.md` for the claim, then `standards/visual.md` when you need exact thresholds |
| what should this say · write the copy · this text is placeholder · there's nothing to put here · it doesn't explain what we do | `standards/content.md` |

### Not written yet

Real requests, but the pack doesn't cover them. If a user asks for one, say so plainly and
fall back to the project's conventions.

Mobile and responsive fixes · contact forms · sign-in and accounts · payments and checkout ·
database and CMS wiring · SEO and page metadata · speed and load times · deployment and
domains · keyboard and screen-reader accessibility.

---

## Rules that always apply

Before a non-trivial change — a feature, a bug fix, a refactor — load `karpathy-guidelines`.
It covers assumptions, scope, surgical edits and how to define done.

Never invent a colour, spacing value, radius, shadow or font size when the project has
tokens. Use what's there; if there are none, propose a small scale and say you're proposing
it.

Never add a dependency without asking, and never add one that duplicates something the
project already has.

Never present an unverified claim as checked. If you didn't run it, it isn't tested.

---

## What's in the pack

`visual-polish` — what people mean by "make it pop", how to diagnose which of the four
things they actually meant, and the shapes that make a page read as generated.

`karpathy-guidelines` — the working rules for any non-trivial code change: state your
assumptions, build the minimum, touch only what the task needs, and define done before you
start.

`standards/visual.md` — the thresholds behind that: contrast minimums, type scale ratios,
measure, spacing steps, and the reasoning for each.

`standards/content.md` — what a page has to say before its design matters: the claim, the
placeholder tells, what counts as proof, and what to do when there's nothing to say yet.
