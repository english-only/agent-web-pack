# Build plan

One batch of changes, then one test. No incremental re-runs.

**Status (2026-11-17, v1.2.0):** Phases A–D implemented and then reworked around borrowed engines.
Thirteen routes, fourteen skills (eleven borrowed), two samples passing the pack's own checks, three
measuring instruments (measure, compare, perf), and a gate that includes the vendored engine's own
validator. Results for the first three-fixture test are in each `RESULTS.md`; the redesign re-run
against the engine completed 2026-11-17 (`fixtures/generic-landing/RESULTS-engine.md`).

**Historical snapshot.** This plan describes the build up to 1.2.0 and is not maintained; later
work plans in `plans/YYYY-MM-DD-<topic>.md`.

---

## The rule this plan now follows

**Don't test what the pack can't support.**

Before any check goes in front of a model, three things must exist for it: the opinion (a
standard), the procedure (a skill that says what to do in what order), and the evidence (a way
to tell whether it was done). A check missing any of the three is a wish, and testing it
measures the model's guesswork rather than the pack.

This rule exists because of what we found: the pack describes hierarchy, space and type well
and can verify none of them, while contrast it verifies properly. One of those is testable and
three aren't, and the three are the ones that make a generated page look generated.

---

## Capability matrix

State at 1.2.0. "Partial" means the standard and the procedure exist and the evidence covers
some of it, not all — usually because the rest needs a human.

| Check | Standard | Procedure | Evidence | Ready |
|---|---|---|---|---|
| The claim / placeholder copy | `content.md` | `visual-polish` step 1 | measure: placeholder tells, repeated sample copy | yes |
| Hierarchy | `visual.md` | `visual-polish` step 2 | measure: type steps, accent count, spacing tiers | partial |
| Space | `visual.md` | `visual-polish` step 3 | measure: section padding tiers | yes |
| Type | `visual.md` | `visual-polish` + `wensity-typography` | measure: sizes, steps, characters per line | yes |
| Contrast | `visual.md` | `visual-polish` | measure | yes |
| Mobile layout | `responsive.md` | `fix-mobile-layout` | measure at 320/390: overflow, targets, body size | yes |
| Contact form | `forms.md` | `wire-a-form` | measure: labels; manual: submit and read the status | partial |
| SEO basics | `seo.md` | `seo` (borrowed) | measure `--seo` | yes |
| Accessibility | `accessibility.md` | `accessibility` (borrowed) | measure + manual keyboard and zoom pass | partial |
| Direction / taste | `inspiration.md` | `taste-engine` (borrowed) | `compare.mjs` proves the change; judgement of fit is human | partial |
| Performance | `seo.md` | `performance`, `core-web-vitals` (borrowed) | `scripts/perf.mjs`: LCP, CLS, TTFB, weight | partial |

A row with "yes" is testable. "Partial" means an agent can follow it and be checked on part of
it, and must say which part wasn't checked. "No" means don't build a route on it yet.


---

## What exists at 1.2.0

`AGENTS.md` is the map: thirteen routes, the rules that always apply, and an explicit list of what
the pack does not cover.

Fourteen skills. Ten are borrowed and pinned — `taste-engine`, the three Wensity skills,
`form-ux-skill`, and Addy Osmani's `seo`, `accessibility`, `performance`, `core-web-vitals` and
`web-quality-audit`. Three are ours, because no permissive upstream states those policies:
`visual-polish`, `fix-mobile-layout`, `wire-a-form`. One is borrowed with a labelled overlay:
`karpathy-guidelines`.

Eight standards, three instruments (`measure`, `compare`, `perf`), a sixteen-check gate with CI,
two samples that pass all of it, and three fixtures with recorded before-states.

This section used to describe a pack with one route and no tokens. It kept that text long enough
to be false, which is why the audit that found it is recorded in `DECISIONS.md`.

---

## What the ecosystem already provides

Found during research, so we don't rebuild it.

Agent Skills has a published specification and a reference validator (`agentskills` on
PyPI). The DTCG publishes a JSON Schema for 2025.10, which is the real validator — Terrazzo's
`check` passes invalid files and was removed. Deque publishes an official axe MCP;
`html-validate` covers markup; `pa11y` and `unlighthouse-ci` were candidates for the CLI side, and pa11y was dropped because nothing used it. Design skills are a crowded
field (`wensity/skills`, Vercel Labs `frontend-design`, `Dragoon0x/taste-skills`,
`tens` of marketplace listings), so typography and UX writing get borrowed, not written.
Design references: INSPO, A1 Gallery, Made Good Designs, Awwwards.

---

## Phase A — Foundation: make every check backable

**Tokens.** A real DTCG token set, not a stub: colour roles, a type scale, a spacing scale,
radius, motion durations. This is the default the agent proposes when a project has none, and
the thing the measurement script compares against. Validated by the existing ajv check.

**Measurement.** A script that opens a rendered page and reports arithmetic, not opinion:
distinct font sizes and their ratio, distinct vertical gaps and whether they form two tiers,
body line length in characters, every text/background pair with its contrast ratio, count of
accent-coloured elements, and heading levels in order. This is what turns "three sizes with
distinct jobs" into something the agent can check before claiming it.

**Index.** A generated `index.json` of phrase families and the path each loads, so weaker
models can search rather than read prose. Generated from the map so the two can't drift.

**Install.** `install.sh`: symlinks per harness, a discovery check that proves the skill
loads, and a printed summary of what it did.

**Compliance.** Every skill passes `agentskills validate`. `whenToUse` stays out; the spec
rejects it.

Exit criterion: every row in the capability matrix that we intend to test has all three
columns filled. (Met for the routes shipped; performance is measured for the lab, not the field.)

---

## Phase B — Breadth

Three skills, chosen by frequency rather than taxonomy.

`fix-mobile-layout` — overflow, tap targets, text at 360px, and why a shrunken desktop isn't a
mobile layout. Backed by new measurement: horizontal overflow, tap target sizes, text size.

`wire-a-form` — the most common real job, and the first genuine test of the middle-end claim:
validation, the endpoint, spam, success and error states, what the notification email needs.

`seo` (borrowed) — titles, descriptions, canonicals, structured data, sitemap, share previews.
Replaced our own version in 1.2.0.

Each one ships with its standard, its procedure and its evidence, or it doesn't ship.

---

## Phase C — Borrow

Typography and UX writing, adopted from existing published skills. Pinned, attributed in
`THIRD-PARTY.md`, one owner per concern, overlay only where the pack's context genuinely
differs.

---

## Phase D — The gate

`npm run verify` is the whole thing: tokens against the schema, skills against the spec, index
against the files, links against the tree, the vendored engine against its own validator, and the
samples' HTML. `verify:full` adds measurement, performance, comparison and the fixture self-test.
Non-zero exit on any failure.

---

## Out of scope, deliberately

Authentication, payments, CMS wiring, deployment, database design. They stay on the "not
written yet" list where the agent says so instead of improvising.

---

## The test, once, at the end

Three fixtures, one prompt each, before-state recorded before every run.

The generic landing page, with "this looks generic, make it look better". A page broken at
360px. A page whose contact form doesn't send.

Passing means: the right skill loaded, the real problem named before any styling, the
measurement evidence reported, and an honest list of what couldn't be verified.
