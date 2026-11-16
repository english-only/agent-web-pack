# Build plan

One batch of changes, then one test. No incremental re-runs.

**Status (2026-11-16):** V1 released. Phases A–D implemented, nine routes live, two samples
passing the pack's own checks, gates green. The three-fixture test has run: results in each
fixture's `RESULTS.md`.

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

Current state. Anything not "backed" is not ready to be tested.

| Check | Standard | Procedure | Evidence | Ready |
|---|---|---|---|---|
| The claim / placeholder copy | `standards/content.md` | `visual-polish` step 1 | none — human read | partial |
| Hierarchy | `standards/visual.md` | `visual-polish` step 2 | none | no |
| Space | `standards/visual.md` | `visual-polish` step 3 | none | no |
| Type | `standards/visual.md` | `visual-polish` step 4 | none | no |
| Contrast | `standards/visual.md` | `visual-polish` step 3 | pa11y / axe | yes |
| Placeholder detection | `standards/content.md` | `visual-polish` step 1 | none — greppable in principle | partial |
| Mobile layout | none | none | none | no |
| Contact form | none | none | none | no |
| SEO basics | none | none | none | no |

Columns are filled in as work lands. A row with three yeses is testable; anything less is work
in progress.

---

## What exists today

`AGENTS.md` (110 lines, nine defaults, one working route), two skills (`visual-polish`,
`karpathy-guidelines`), two standards (`visual.md`, `content.md`), planning docs, one fixture
with a recorded before-state, and a verification gate that checks skills and tokens.

Not present: a real token set, any measurement of a rendered page, an installer, an index,
and six of the seven skills the map implies.

---

## What the ecosystem already provides

Found during research, so we don't rebuild it.

Agent Skills has a published specification and a reference validator (`agentskills` on
PyPI). The DTCG publishes a JSON Schema for 2025.10, which is the real validator — Terrazzo's
`check` passes invalid files and was removed. Deque publishes an official axe MCP;
`pa11y`, `html-validate` and `unlighthouse-ci` cover the CLI side. Design skills are a crowded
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
columns filled.

---

## Phase B — Breadth

Three skills, chosen by frequency rather than taxonomy.

`fix-mobile-layout` — overflow, tap targets, text at 360px, and why a shrunken desktop isn't a
mobile layout. Backed by new measurement: horizontal overflow, tap target sizes, text size.

`wire-a-form` — the most common real job, and the first genuine test of the middle-end claim:
validation, the endpoint, spam, success and error states, what the notification email needs.

`get-found-on-google` — titles, descriptions, one h1, structured data, sitemap, share
previews. Cheap, valuable, largely checkable with existing tools.

Each one ships with its standard, its procedure and its evidence, or it doesn't ship.

---

## Phase C — Borrow

Typography and UX writing, adopted from existing published skills. Pinned, attributed in
`THIRD-PARTY.md`, one owner per concern, overlay only where the pack's context genuinely
differs.

---

## Phase D — The gate

`npm run verify` becomes the whole thing: skills against the spec, tokens against the schema,
fixture HTML, fixture accessibility, and the measurement script's thresholds. Non-zero exit on
any failure, one command, no second runtime.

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
