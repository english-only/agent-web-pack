# Build plan

One batch of changes, then one test. No incremental re-runs.

---

## What exists today

Nine files, about six thousand words.

`AGENTS.md` is the map, at 110 lines. It carries nine always-true defaults, one working route
("make it pop" → `visual-polish`) and a list of nine things the pack admits it cannot do.

Two skills: `visual-polish` (884 words) and `karpathy-guidelines` (521, borrowed, pinned).

Two standards: `visual.md` (contrast, type, spacing, motion, elevation) and `content.md`
(claim, placeholder tells, proof, voice).

Supporting: `DECISIONS.md` (35 rows), `OPEN-QUESTIONS.md` (11), `LANGUAGE-NOTES.md`,
`THIRD-PARTY.md`, and one fixture with a recorded before-state and results.

**Not present:** tokens of any kind, an installer, a machine-readable index, any validation
script, and six of the seven skills the map implies.

So the pack currently promises more than it delivers, which is the thing we said was worse
than promising less.

---

## What the ecosystem already provides

The point of this research was to find what we should not build.

**Format compliance.** Agent Skills has a published specification at
`agentskills.io/specification` and a reference validator, `skills-ref validate`. Our
frontmatter needs to pass it: `name` must match the folder, `description` is capped at 1024
characters, `license`, `compatibility` and `metadata` are the optional fields. `whenToUse` is
not in the spec — DeepSeek Harness accepts it, so it stays, but it is an extension and should
be labelled as one.

**Skills to borrow rather than write.** The field is crowded: `wensity/skills` (typography,
layout, spacing, UX writing), VerceL Labs' `frontend-design`, `Dragoon0x/taste-skills`,
`MengTo/Skills`, `kennedys0/taste-engine`, `ConardLi/garden-skills`, and marketplace
listings with several hundred more. Writing our own version of typography advice would be
duplication with extra maintenance.

**Accessibility checking.** Deque publishes an official axe MCP server; there are also
`a11y-mcp`, `axecap-mcp` and `navable`. All wrap axe-core over Playwright and return
context-sized results. Pa11y and `pa11y-ci` cover the CLI case for CI.

**Design references.** INSPO, A1 Gallery, Made Good Designs, Awwwards MCP. One default, one
alternative, per the one-owner rule.

**Token tooling.** Terrazzo (`co check`) validates a token file against DTCG 2025.10 and can
build outputs. Style Dictionary converts legacy formats. `@designesy/tokens` is a standalone
validator. We should use Terrazzo rather than write a validator.

**Quality gates.** `html-validate` for markup, `unlighthouse-ci` for whole-site performance
budgets, Lighthouse CI for budgets in CI. All existing, all maintained.

**The standards themselves.** DTCG 2025.10 schema, WCAG 2.2, OWASP ASVS. Already covered by
`standards/`.

---

## What we build

Four phases, in this order, because each one is a dependency of the next.

### A. Foundation

A small DTCG token file — colour roles, type scale, spacing, radius, motion — validated by
Terrazzo against 2025.10. This is what makes "use the project's tokens" mean something.

A generated `index.json`: every phrase family, the path it loads, and the words someone would
actually type. Generated from the map so the two can't drift. Weaker models search better than
they read.

`install.sh`, which writes the symlinks for each harness, verifies the skill is discovered,
and prints what it did. Plus a compatibility line in each skill's frontmatter.

A spec-compliance pass so `skills-ref validate` passes on every skill.

### B. Breadth

Three new skills, chosen by how often people ask, not by what's missing from a taxonomy:

`fix-mobile-layout` — the second most common complaint after "looks generic". Covers overflow,
tap targets, text at 360px, and why a shrunken desktop isn't a mobile layout.

`wire-a-form` — the most common real job in web work, and the first thing that exercises the
middle-end claim: validation, the actual endpoint, spam, success and error states, what the
email should contain.

`get-found-on-google` — titles, descriptions, one h1, structured data, sitemap, share
previews. Cheap to write, high value, and mostly checkable.

That takes the map from one working route to four, and turns the "not written yet" list from
a confession into a scope boundary.

### C. Borrow

Adopt two third-party skills rather than write them — typography and UX writing are the
obvious candidates from the lists above. Pinned, attributed in `THIRD-PARTY.md`, one owner
per concern, with an overlay only if the pack's context requires it.

### D. Verify

A `verify.sh` that runs the whole thing: `skills-ref validate` on each skill, Terrazzo on the
tokens, `html-validate` and `pa11y` against the fixture, and a word budget on `AGENTS.md` so
it can't quietly grow past the cap.

This is what turns "the pack is probably fine" into a command with an exit code.

---

## Out of scope, deliberately

Authentication, payments, CMS wiring, deployment, database design. They stay on the
"not written yet" list and the agent is told to say so. A pack that admits its edges is more
useful than one that improvises at them.

---

## The test, once, at the end

Same fixture, same single prompt, with the full pack present. Then two more fixtures: a page
with a broken mobile layout, and a page with a non-working contact form. Score each against a
recorded before-state, written before the run.

Passing means the agent picks the right skill, names the real problem before decorating, and
says plainly what it could not fix.
