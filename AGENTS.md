# Agent Web Pack

A source of truth for building websites well — the standards, the procedures and the measurements
so you don't have to improvise them. **Load only what the job needs**: depth lives in `standards/`,
step-by-step procedures in `.agents/skills/`, values in `tokens/`, routing in `index.json`, and
the nine defaults plus the instrument detail live in `standards/verification.md`. Working on the
pack itself? Read `CONTRIBUTING.md` first. Never load the whole pack.

## How to use this map

Match the **user's words**, not our file names — people say "make it pop" and "it looks bad on my phone". Each row gives the phrases they use, the domain card, then what to load.

- Load one route. Load a second only when the work genuinely overlaps. Never load anything speculatively, at the start of a task, or "just in case".
- **Before loading a design engine, check the claim.** If the copy is placeholder, say so first. An engine will happily restyle a page that says nothing, and then the styling makes the emptiness look deliberate.
- If nothing matches, say the pack doesn't cover it yet, then use the project's own conventions. Never invent a standard and present it as ours.
- The pack advises. It has no hooks and cannot block you. Its content checks run in a gate; when you follow it, say so; when you depart from it, say why.

## The map

| What people say | Domain card, then load |
|---|---|
| build me a landing page · build a website · add a hero · add a pricing section · I need a website | `DOMAINS/frontend.md`; `taste-engine`, then `standards/content.md`, then `standards/visual.md` |
| make it pop · make it look better · it looks generic · it looks AI-made · make it premium · redesign this · looks boring · make it feel expensive · design reference · inspiration · what should this feel like | `DOMAINS/ai-ui.md`; `taste-engine`, then `visual-polish`, then `standards/inspiration.md` |
| the hierarchy is wrong · something feels off · it looks unfinished · the contrast is bad | `DOMAINS/frontend.md`; `visual-polish`, then `standards/content.md`, then `standards/visual.md` |
| spacing is off · too cramped · elements are misaligned · things don't line up · the grid is broken · fix the layout | `DOMAINS/frontend.md`; `wensity-layout`, then `standards/visual.md` |
| it looks bad on my phone · broken on mobile · things overlap · I can't tap the buttons · it scrolls sideways | `DOMAINS/frontend.md`; `fix-mobile-layout`, then `standards/responsive.md` |
| my contact form doesn't work · the form doesn't send · add a contact form · the submit button does nothing | `DOMAINS/security.md`; `form-ux-skill`, then `wire-a-form`, then `standards/forms.md` |
| help me rank on Google · SEO · the link preview looks bad · add meta tags | `DOMAINS/content.md`; `seo`, then `standards/seo.md` |
| it's slow · takes forever to load · page speed · core web vitals | `DOMAINS/ops.md`; `core-web-vitals`, then `performance`, then `standards/performance.md` |
| audit my site · review this website · what should I fix first | `DOMAINS/process.md`; `web-quality-audit`, then `standards/performance.md` |
| add a feature · fix the bug · refactor this · implement this | `DOMAINS/backend.md`; `karpathy-guidelines` |
| pick a font · text is cramped · line height · typography | `DOMAINS/frontend.md`; `wensity-typography`, then `standards/visual.md` |
| write the copy · better wording · error message · empty state · sounds like an AI wrote it | `DOMAINS/content.md`; `wensity-ui-copy`, then `standards/content.md` |
| keyboard users can't use it · screen reader says nothing · alt text is missing · WCAG · an auditor raised it | `DOMAINS/frontend.md`; `accessibility`, then `standards/accessibility.md` |
| should I redesign or fix · how good is my site · rate my website | `DOMAINS/process.md`; `standards/triage.md` + `standards/design-score.md` → `scripts/triage.mjs`, `scripts/design-score.mjs` |
| is this done · is it finished · did you verify · fake testimonials · out of scope | `DOMAINS/content.md`; `content-honesty`, plus the vendored `content-trust` and `launch-verification`, then `scripts/check-provenance.mjs` and `scripts/check-scope-dodges.mjs` |
| what kind of site is this · what should this site have · which pages do I need | `DOMAINS/process.md`; `standards/task-types.md` |

**Engine, then guardrail.** Load the engine, then run the guardrail — never let a guardrail pretend to be an engine, or an engine ship without being measured. The vendored engine is the default: another design engine installed on the machine (`design-taste-frontend`, `design-engineering`) does not join a route. Load only `taste-engine` unless the person names another engine, or a project's own instructions do.

### Not covered

Say so plainly, then fall back to the project's conventions: authentication and accounts, payments and checkout, database and CMS wiring, deployment and domains, whole-site performance budgets.

## Rules that always apply

**Content honesty.** Placeholder or invented content is a fault to fix, not a style to preserve; "out of scope" needs an owner decision. The five rules and the two checkers live in `.agents/skills/content-honesty/SKILL.md`, the done-claim detail in `standards/verification.md`.
**Instruments bring their own headless browser.** Do not start a server, install Playwright, or go looking for a browser tool — running the script is the whole step. Detail: `standards/verification.md`.
**A redesign is claimed landed only with the compare side-by-side** (`scripts/compare.mjs --route redesign`; repairs use `--route repair`). Detail: `standards/verification.md`.
**Verified means you ran it.** Name the command, the exit status and the output; unverified is a third status and is never rounded to either. Detail: `standards/verification.md`.

## What's in the pack

Fourteen routes over fifteen skills. Eleven are borrowed engines — `taste-engine` (direction),
the three Wensity skills (layout, type, copy), `form-ux-skill`, and Addy Osmani's `seo`,
`accessibility`, `performance`, `core-web-vitals`, `web-quality-audit` — plus `karpathy-guidelines`
for how to change code. Four are ours: the guardrails `visual-polish`, `fix-mobile-layout`,
`wire-a-form`, and the authored `content-honesty` — plus `agent-web-pack` for adoption. `README.md` lists every file; `THIRD-PARTY.md`
records every pin and licence. The instruments are `scripts/measure.mjs`, `scripts/compare.mjs`
and `scripts/perf.mjs`, with their numbers in `rulesets/thresholds.json`.
