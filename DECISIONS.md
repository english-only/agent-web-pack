# Agent Web Pack — Decision Ledger

**Purpose:** one line per decision that changes what the pack does. If it doesn't change
behaviour, it's a note, not a decision.

**Status values:** `settled` · `proposed` · `review` · `rejected` · `needs-evidence`

**How to resume after context loss:** read this file, then `OPEN-QUESTIONS.md`, then
`LANGUAGE-NOTES.md`. Do not re-litigate settled rows without new evidence — put the new
evidence in the row rather than starting the argument again.

---

## Settled

| # | Decision | Why / evidence | Date |
|---|----------|----------------|------|
| 1 | **Identity:** Agent Web Pack is an extensible software engineering system that helps coding agents plan, build, test, secure and maintain industry-standard web development projects and websites. | Owner's own wording, corrected from an earlier "full-stack applications" framing. | 2026-11-14 |
| 2 | **Scope:** front-end, middle-end and back-end, at *website* depth. Application-scale backend is out; may return in later updates. | Owner: "wire up websites efficiently with modern and sustainable practices". Alternatives, added 2026-11-19 without re-litigating: full-stack application scope was the considered alternative and is recorded as rejected (R2); any scope narrower than websites was not weighed at the time. | 2026-11-14 |
| 3 | **Middle-end, primary:** route handlers, API endpoints, server actions, edge functions — the request layer between browser and database. | Owner confirmed as the primary meaning. | 2026-11-14 |
| 4 | **Middle-end, secondary:** integrations — payments, email, CMS, analytics, auth providers. | Owner confirmed both readings apply. | 2026-11-14 |
| 5 | **Stance:** the pack advises. It is a source of truth for guidelines, rulesets and configuration. It is not an enforcement engine and cannot block agent writes. | Owner: "basically standards so, advise". Also honest about what a skill pack can physically do. | 2026-11-14 |
| 6 | **Consequence of row 5:** the pack's value is trust and findability, not validation machinery. Curation and indexing are the product. | Follows from row 5. | 2026-11-14 |
| 7 | **Third-party skills are borrowed, not rewritten.** Each is pinned to a version, attributed with source and licence. | Owner agreed. Prevents silent upstream drift. | 2026-11-14 |
| 8 | **One owner per concern.** If two skills cover the same concern, one is the default and the others are labelled alternatives. | Owner agreed. Stops the agent picking whichever it read last. | 2026-11-14 |
| 9 | **No router sub-agent** as the front door. The pack ships a map/index instead. | A router costs a model call, loses context in the handoff, and is really just a lookup. The main agent is already the router. Alternatives, added 2026-11-19: the dedicated router itself was the alternative and lost on the reasons in this cell; a router-plus-index hybrid was never weighed at the time — row 10 later deferred only a narrow router for searching. | 2026-11-14 |
| 10 | **A router/research agent may be added later**, for one narrow job: searching the pack once it outgrows a map. | Owner agreed to defer. | 2026-11-14 |
| 11 | **Map is organised by plain-language user intent**, not by resource type. Built for a vibe coder who doesn't know what a component library is. | Owner's read: users prompt in plain English. | 2026-11-14 |
| 12 | **INSPO (inspomcp.dev) is an optional MCP** for visual direction — references and design notes, not templates to copy. | Owner proposed; verified it exists and does what's claimed. | 2026-11-14 |
| 13 | **Success criterion (from earlier planning):** outputs are judged against the pack's industry standards *and* against best-in-class references, then gaps are fixed and re-tested. | Agreed in the original planning session. Detail still missing — see open questions. | 2026-11-14 |
| 14 | **Phrases are keys, not answers.** The pack ships a keyword-rich list of everyday prompts and lets the agent do the translating. Each phrase family points at the standards for that concern; it does not prescribe a fixed interpretation. | Owner's call: the agent has project context the pack doesn't, so fixed translations would be brittle. Phrases find the right file; the file supplies the standards. | 2026-11-14 |
| 15 | *Number unused.* No row 15 was ever written; the committed ledger jumps 14→16 in every version on record. Rows are cited by number (rows 5, 27, 42, 57, 63), so the gap stays and is marked rather than renumbering. | Every committed version of this file checked 2026-11-19 (`git log -p DECISIONS.md`): none contains a row 15. | 2026-11-19 |
| 16 | **Examples are inline, references are optional enrichment.** Each phrase family carries one short worked example; visual-reference MCPs are used only if the user has installed one. | An inline example always works; a reference is a second step a weak model may skip, and links rot. | 2026-11-14 |
| 17 | **Reference MCP policy: one default, one alternative.** No pile of overlapping galleries. | Same one-owner-per-concern rule as borrowed skills. | 2026-11-14 |
| 18 | **The pack must be fully useful with no MCP installed.** Reference lookups never gate an entry. | Vibe coders will not configure an MCP; a dependency there breaks the common case. | 2026-11-14 |
| 19 | **Phrase language is researched, not invented.** The index is seeded from real phrasing found in public sources and keeps absorbing real prompts. | Owner has no saved prompts (voice-types everything), so public sources are the ground truth. | 2026-11-14 |
| 20 | **Target harnesses:** opencode, DeepSeek Harness (`dsh`), Cline, Aider, Goose. Roo Code and Kilo Code are followers — they inherit support rather than getting dedicated work. | These read AGENTS.md natively, speak MCP, and take local or OpenAI-compatible endpoints. Alternatives, added 2026-11-19: not recorded at the time — the ledger does not say which other harnesses were surveyed before this list; Claude Code surfaces later in row 23, and Roo Code and Kilo Code are named in this row itself as followers. | 2026-11-15 |
| 21 | **One canonical source, thin adapters.** `AGENTS.md` is the map; `SKILL.md` files under `.agents/skills/` are the on-demand content; a symlink or pointer is all any other harness gets. | `dsh` reads `SKILL.md` from `.agents/skills` by default, and the frontmatter shape matches what other harnesses already use. Adapters stay one line instead of being forks. | 2026-11-15 |
| 22 | **Positioning:** built *for the constraint* of open-weight models, not exclusively for them. Works anywhere. | A pack designed to survive a 30B model is better for every model. Exclusive branding shrinks the audience without improving the product. | 2026-11-15 |
| 23 | **Claude Code is supported, not targeted.** Two symlinks — `CLAUDE.md` → `AGENTS.md` and `.claude/skills` → `.agents/skills` — and it works unchanged. | Claude Code still loads skills only from `.claude/skills/` (open issues ask for `.agents/skills`), and reads `CLAUDE.md` rather than `AGENTS.md`. Symlinks dedupe, so it loads each skill once. | 2026-11-15 |
| 24 | **No harness-specific content.** If something only works in one harness, it lives in the adapter or doesn't ship. | Content forks are how packs rot. The contract is `AGENTS.md` plus plain `SKILL.md`. | 2026-11-15 |
| 25 | **Four homes, one job each.** `AGENTS.md` holds the always-true defaults covering most jobs; `standards/` holds per-domain constraints and reasoning; `.agents/skills/` holds step-by-step procedures; `tokens/` holds concrete values. | Owner asked for standards to live beside the pack rather than crammed into skills. Splitting by nature avoids the same rule living in two places. Alternatives, added 2026-11-19: folding the standards into the skills was the arrangement the owner ruled out; a single all-in-one map without skills was not weighed and recorded at the time. | 2026-11-15 |
| 26 | **Dividing rule for our own files:** standards contain constraints, never values; a hex code or pixel value belongs in `tokens/`; our skills contain procedure, never thresholds. Borrowed skills keep their own internal values — they are engines, and rewriting their numbers would break their identity. | One home per fact for what we author. Vendored engines are exempt because their numbers are the product. | 2026-11-15 |
| 27 | **No `rulesets/` folder** — *superseded by row 42.* | The earlier plan's ruleset files mixed constraints and values, which is what caused the duplication risk. | 2026-11-15 |
| 28 | **`AGENTS.md` is capped.** It holds only rules needed on most jobs. A rule that applies to a minority of work lives in a skill or a standard. | It is read on every turn, so its length is a permanent tax on every request, and models start skipping the middle when it grows. | 2026-11-15 |
| 29 | **Test fixture is a real published template**, pinned at a commit and cloned rather than vendored. Currently the MIT-licensed Blue Star Tailwind template. | Owner wants accuracy, not a staged failure. A real template has real faults: placeholder copy, zero-value stats, duplicated case studies, competing accents. | 2026-11-15 |
| 30 | **Fixtures are never committed with third-party assets.** `fetch.sh` pins the upstream commit; `.work/` is gitignored. | The template's images are stock and not covered by its MIT licence. | 2026-11-15 |
| 31 | **Record the before-state diagnosis before running any test.** The agent's output is compared against a fixed written answer, not against our memory. | Otherwise the test quietly becomes "does it look different" instead of "does it diagnose correctly". | 2026-11-15 |
| 32 | **Adopted `karpathy-guidelines`** from https://github.com/multica-ai/andrej-karpathy-skills (MIT), pinned at commit `2c6061`. Upstream text kept verbatim; our additions sit in a labelled overlay. | Covers the failure modes we see most: scope creep, speculative abstraction, drive-by refactors, unverified "done". | 2026-11-16 |
| 33 | **Overlay on borrowed advice:** where it says "ask when uncertain", the pack version asks in plain language, offers a default, and proceeds with the safest reversible choice if no answer comes. "Verified" means a check ran. | The audience is often a vibe coder who cannot answer a technical question. Asking without a default stalls them. | 2026-11-16 |
| 34 | **Provenance lives in `THIRD-PARTY.md`**, one row per borrowed asset with licence and commit pin, plus the update procedure. | Row 7 says borrowed skills are pinned and attributed; a table is cheaper to audit than trusting each file's memory. | 2026-11-16 |
| 35 | **`standards/content.md` written:** claim, placeholder tells, proof rules, what to do when there's nothing to say, voice. | Both test arms failed on content, so content is the highest-value gap. Skills point at it rather than duplicating it. | 2026-11-16 |
| 36 | **Terrazzo removed; ajv validates tokens against the vendored DTCG schema.** | Tested: Terrazzo's `check` passed a token with `$type: "colour"` and one with no `$type`. It is a linter and builder, not a spec validator. A gate that passes invalid files is worse than no gate. Alternatives, added 2026-11-19: only two candidates were weighed — Terrazzo (lost on the test above) and ajv; no other validator was recorded at the time. | 2026-11-16 |
| 37 | **`scripts/measure.mjs` is the evidence layer.** Measures type sizes, steps, line length, spacing tiers, contrast pairs, accent count, heading order, overflow, tap targets, labels, alt text and placeholder tells. Exits non-zero on a broken threshold. | The standards asserted these and nothing could verify them. Now hierarchy, space and type are testable, not just described. | 2026-11-16 |
| 38 | **`index.json` is the machine map; `check-index.mjs` keeps it honest.** Every phrase routes, every path exists, every skill is routed and named in AGENTS.md. | Weaker models search better than they read prose, and two maps drift unless something compares them. | 2026-11-16 |
| 39 | **`install.sh` links, never copies, and verifies discovery.** Refuses to overwrite real files; idempotent. | One copy of the pack means one copy to maintain. | 2026-11-16 |
| 40 | **Borrowed `wensity-typography` and `wensity-ui-copy`** (MIT, pinned `ec90193`), verbatim, frontmatter metadata added only. `standards/content.md` yields voice to the copy skill. | One owner per concern, applied for the first time. Writing our own typography advice would duplicate a specialist. | 2026-11-16 |
| 41 | **The gate self-tests.** `verify:full` asserts the measurement still finds known faults on the broken fixture. (`verify` is the fast half: tokens, skills, index, sample HTML.) | A validator that silently stops detecting is the failure mode we spent this project arguing about. | 2026-11-16 |
| 42 | **`rulesets/thresholds.json` exists after all, with a narrow job:** the numbers `measure.mjs` enforces, in one place. Standards keep the prose and reasoning; tokens keep design values. | The audit found the checker hardcoding numbers the standards also stated, so they could drift. This supersedes row 27: the rejected thing was rulesets as a second copy of the standards, not a numeric contract. | 2026-11-16 |
| 43 | **Samples are part of the pack and must pass the pack's own checks.** `samples/landing` and `samples/form` pass `measure --seo` and `html-validate`. | A standard nobody can satisfy in one page is a wish. The samples are the proof and the reference. | 2026-11-16 |
| 44 | **Accessibility is a route, not a caveat** — *the skill named here was replaced in row 57; the route and standard remain.* | `check-accessibility` plus `standards/accessibility.md`; the "not covered" list no longer includes it. The measurement checked contrast, labels and alt text, and no document told the agent what those rules were — a check with no written rule behind it. | 2026-11-16 |
| 45 | **The installer links the whole pack**, not just the map: `standards/`, `tokens/`, `rulesets/`, `scripts/`, `schemas/`. | Without them every relative path in the map and the skills broke after install. Found by the consistency audit. | 2026-11-16 |
| 46 | **Measurement corrections:** body size is judged on paragraphs at phone width, accents are counted across painted properties including button backgrounds, taps inside a label are measured as the label, inline links are exempt, duplicate sample copy is detected, and every threshold reads from `rulesets/thresholds.json`. | Each was a case where the checker was stricter or looser than the standard it cites. | 2026-11-16 |
| 47 | **Two gates:** `verify` (tokens, skills, index, sample HTML — fast, no browser) and `verify:full` (adds sample measurement and the fixture self-test). | The full gate needs a cloned fixture and a browser; a clean checkout should still be able to run the cheap half. | 2026-11-16 |
| 48 | **The pack is curation plus bridges, not authorship.** A borrowed **engine** decides what to make; our layer is the **guardrail** — content check, standards, measurement. AGENTS.md states the division explicitly. | Owner's direction: take as much as possible from third parties, build only the bridges. Writing a better typography or taste skill than the specialists is duplication with maintenance. | 2026-11-17 |
| 49 | **`taste-engine` vendored (MIT, pinned `9373027`)** as the redesign engine. "Make it pop", "looks generic", "make it premium" route to it, then `visual-polish` as the guardrail. | It solves the one thing our first test failed: it replaces the look, with named style packs, instead of making a subtle correction. 788KB, self-contained, passes the Agent Skills spec. | 2026-11-17 |
| 50 | **`choose-a-direction` deleted.** Ours, and superseded by the engine. `standards/inspiration.md` stays as the rule about copying versus referencing. | One owner per concern, and the owner should be the specialist. | 2026-11-17 |
| 51 | **Impeccable is recommended, not vendored** (Apache 2.0, `pbakaus/impeccable`). It ships a binary launcher and 2.3MB of references; its `bolder` / `redesign` commands are the alternative engine when installed. | Apache is fine to vendor, but a downloading launcher is a supply-chain decision the pack should not make for every user. | 2026-11-17 |
| 52 | **`visual-polish` demoted to guardrail and repair.** It keeps the content check, the diagnosis order and the measurement rule; it no longer claims to be what makes a page look different. | Its own worked example celebrated removing rather than adding — the right call for a defect, the wrong answer to "make it pop". | 2026-11-17 |
| 53 | **A dozen explicit bridge rules** in `standards/inspiration.md`, derived from reading the engine against our standards: precedence ladder, content before the style question, non-interactive style choice, extra colour roles allowed only if measured, the seven-section template is scoped to the engine's showcases, gradient text checked at both stops, no unasked fonts or stock images, and `compare.mjs` as proof of visible change. | The engine and our standards mostly agree; these are the eight places they don't, and each needed a written ruling rather than a silent preference. | 2026-11-17 |
| 54 | **A preflight line in `AGENTS.md`**: check the claim before loading a design engine. | Precedence carried by load order is not precedence. The map is read before any skill, so the rule has to live there. | 2026-11-17 |
| 55 | **`scripts/compare.mjs`** renders before and after at the same width, saves a side-by-side image, and reports the share of the first screen that changed. Under 10% is invisible; under 35% is a tidy-up. | "Make it pop" needed an instrument, not another opinion. Its first run scored the 1.0.0 redesign at 28% — a tidy-up — which matches the eye; the image is committed at `fixtures/generic-landing/compare-v1.png`. | 2026-11-17 |
| 56 | **Gradient and clipped-background text is counted, not silently skipped** by the contrast check. | The engine's fidelity gate asks for chrome and metallic fills; those were exactly the pairs the checker was dropping without saying so. | 2026-11-17 |
| 57 | **Our `get-found-on-google` and `check-accessibility` deleted**, replaced by Addy Osmani's `seo` and `accessibility` skills (MIT, vendored). Added `performance`, `core-web-vitals` and `web-quality-audit` from the same repo, which closes the performance gap as a taught route and gives whole-site audit a home. | They are deeper, maintained, and permissively licensed. Writing our own was duplication; the audit agreed on all four. | 2026-11-17 |
| 58 | **`form-ux-skill` vendored (MIT); `wire-a-form` reduced to a delivery bridge** — endpoint contract, status codes, spam, notification, verification. | The upstream owns fields, validation and error recovery; nothing upstream covers delivery, which is where forms actually fail. | 2026-11-17 |
| 59 | **Gates strengthened:** the vendored `taste-engine` runs its own `validate-pack.py`; `check-index` now also requires every routed skill to appear in README; `install.sh` checks all nine links and fails when one is missing, and says when skill validation was skipped. Removed `pa11y` (unused, and the undeclared source of Chrome); declared `puppeteer` and install Chrome explicitly in CI. | Every one of these was a claim in the docs that nothing performed — the failure mode this project exists to argue against. | 2026-11-17 |
| 60 | **Pack overlay added to `wensity-ui-copy`:** invented names, prices and testimonials are labelled in the page or removed, and `standards/content.md` outranks the skill on anything a reader could mistake for fact. | The skill recommends realistic sample data for prototypes; the pack ships pages, where that becomes a false claim. | 2026-11-17 |
| 61 | **Provenance table covers every borrowed skill**, and the vendored `taste-engine` now includes its `tests/` so upstream's own validator passes and none of its internal links dangle. | A vendored copy that cannot pass its own validation is not a copy, it is a fork. | 2026-11-17 |
| 62 | **`scripts/perf.mjs` measures what the performance route teaches** — LCP, CLS, TTFB, transfer weight and JS weight from a cold cache, against budgets in `rulesets/thresholds.json`. INP is reported as unmeasured. | The pack taught Core Web Vitals and measured none of them. The fixture turns out to ship 17.4MB of images; no design review would have found that. | 2026-11-17 |
| 63 | **The vendored engine is the default; other installed engines are opt-in.** A run on this machine auto-selected the globally installed `design-taste-frontend` because it happened to be present. | A pack whose behaviour changes with whatever is installed is not reproducible, and an unlicensed skill should never be chosen automatically. | 2026-11-17 |
| 64 | **`scripts/check-upstream.mjs` reports drift on every pin.** `npm run check:drift` asks GitHub how far each borrowed commit is behind its repository's head, and names which local paths use it. Informational, never in the gate, because the gate must not need a network. | Pins age silently; the update procedure in `THIRD-PARTY.md` was a chore nobody scheduled. Six repositories, not ten skills, so the API cost is twelve requests. | 2026-11-18 |
| 65 | **Website-scope charter written into the repo (`CHARTER.md`).** The pack governs content, presentation, website-depth middle-end and measurable quality. Application-scale backend, databases as a domain, deployment and accounts are out of scope. | The earlier "governance charter" existed only as a note from a previous session and described full-stack scope the pack no longer claims. | 2026-11-18 |
| 66 | **Broken thresholds block a claim of done, not an edit in progress.** An agent may iterate through failing measurements; it may not report completion while they fail. Unrun checks are reported, never implied. | The pack advises and cannot stop writes (row 5), but "done" is a claim the pack can define. Stopping mid-edit produces half-finished work; letting a false "done" pass produces shipped lies. | 2026-11-18 |
| 67 | **`compare.mjs --route repair`** reads the score the other way round: on a repair, a small change is the success verdict, not a failure. The redesign reading stays the default. | The weak-model mobile run scored 1% and the redesign band called it "invisible: nobody would notice" — correct outcome, wrong words. | 2026-11-18 |
| 68 | **The redesign route loads `standards/content.md`.** Placeholder or invented proof may not be left behind a "done" claim; only an explicit person's decision to keep it, stated as a declined failure, closes it. | Two weak-model redesign runs kept "John Doe"/"Awesome Project" while claiming completion; "content before either" was named but not enforced. | 2026-11-18 |
| 69 | **Vendored engines are default; installed engines are opt-in — now stated where the agent reads it.** `AGENTS.md` carries the rule, not only the ledger row 63. | The flint redesign run loaded the globally installed `design-taste-frontend` and drove direction through its tooling without being asked. | 2026-11-18 |
| 70 | **The "hidden overflow" verdict is removed from `measure.mjs`; the plain overflow verdict stays, and the printed overflow line keeps its "(body has overflow-x: hidden)" note.** The removed verdict shared its exact condition with the plain overflow verdict (`overflow > maxPx` plus `hiddenOverflow`), so it could only ever fire alongside a FAIL it duplicated — one fault, two FAIL lines. Cleanup, not weakening: self-test still asserts overflow detection, and `check:gatefail` now pins a masked-overflow page to exactly one overflow verdict. | Audit LOW finding (`audit-tdd-verification.md`); a probe page with `overflow-x: hidden` and a 2000px element fired both `390px overflow` and `390px hidden overflow`, never the latter alone. | 2026-11-19 |
| 71 | **The pack reviews itself: a fresh-context reviewer over every batch's commit range before push, verdict recorded in the working ledger, contract in `CONTRIBUTING.md`.** The alternative — the gate alone — was implicitly in place for 43 commits and is what the audit flagged: the gate can verify mechanics, not that a batch does what its plan says. | Audit Critical finding (`audit-process.md` S1). The practice already existed for the three batches before this row (Tasks 1–3 reviewed this way, verdicts in `.superpowers/sdd/`); this row adopts it as the contract rather than an accident of one plan. | 2026-11-19 |
| 72 | **`check:compare`'s different-pages test asserts the landing-vs-form pair's actual verdict, not a redesign band.** The pair measures 14% — the tidy-up band — because the two samples share a template; requiring a redesign-band grep would couple the gate to sample aesthetics. The test's job is to prove compare renders two different pages and prints a real verdict, which a band grep on the pair's stable output still does. | Task 2 review ruling, accepted in `progress.md` and promoted here as durable. Cost if wrong: none — the hardcoded-output hack the test guards against is still caught. Accepted in the same review: the perf test's heavy page is a generated ~3MB noise PNG (deterministic, `node zlib`, no dependency) because a fake image aborts Chrome's transfer. | 2026-11-19 |
| 73 | **`karpathy-guidelines` reclassified: MIT by declaration with a named author.** The earlier "declared-but-unverified, no holder named" record missed that the upstream plugin manifest names its author (`forrestchang`) beside its `"license": "MIT"` field. Attribution now reads `Copyright (c) forrestchang (multica-ai) and contributors`, sourced from the work itself; the absent `LICENSE` file is recorded as the declaration being the grant's source. | The owner pointed at the upstream README's licence section; re-verification found the manifest's author field, which the licence audit had missed. The correction supersedes the stricter record rather than silently replacing it. | 2026-11-19 |
| 74 | **Content-honesty's sources are vendored or linked, not paraphrased.** ReadyVibe's `content-trust` and `launch-verification` vendored whole (Apache-2.0, pinned `9dce960`, `LICENSE` + `NOTICE` per skill); `jackiectl/research-agent-pitfalls` linked (MIT), not vendored — our two checkers enforce its R01 and the R02 principle, `content-honesty` cites R05, and its own README rules out prose enforcement for the rest. | The v2 spec claimed this vendoring had already happened; it had not. Paraphrasing would be the silent-rewrite failure `THIRD-PARTY.md` exists to prevent. Licence position: Apache-2.0 notices travel with the copies (`THIRD-PARTY-LICENSES.md`), MIT is attributed by link. | 2026-12-09 |
| 74 | **Discovery module adopted (SPEC §5), with a narrow overrule of the engine's one-style-question rule.** Build and redesign routes ask; repair asks zero. Interactive flow: the engine's style question first, up to three topic questions after it in one batch, seven total; ten in two batches of five only for a genuinely ambiguous greenfield build; "use defaults for the rest" after batch one; non-interactive runs ask nothing and state assumptions up front and at the end. Recorded in `standards/inspiration.md` and `standards/discovery.md`. | The weak-model runs assumed an audience, a tone and a purpose and designed for none of them — measured evidence, not stylistic preference. The overrule is narrow so the engine's text and the pack's rule do not silently disagree. | 2026-12-09 |
| 75 | **Question banks with fixed coverage, improvised wording.** `questions/<domain>.json` for all seven domains — 51 questions across twelve topics, each with four distinct options, a default, the `DESIGN.md` brief field it sets, its batch and its domains — gated by `schemas/question.json` and `scripts/discover-lint.mjs` (≤10 per domain, no yes/no, no repeated topic per batch, `sets` must exist in the template; `scripts/test-discovery.mjs` proves the gate catches each rule). | The model writes the questions from a fixed topic schema, so coverage cannot leave gaps and wording stays fresh for each person; a bank nobody can validate is a wish. The DESIGN.md template's brief block grew the seven execution fields (hash and lock refreshed) so every answer has a real landing spot. | 2026-12-09 |
| 76 | **Three named directions in business terms replace auto-applying one.** Before visual work the agent presents three directions, each stating what it feels like (3–5 adjectives), why it fits this business, where it could work against them, and what extends later; the person picks one and the manifest locks `brief.chosen_direction`. Auto-apply happens only in non-interactive runs, declared and reversible. | Narrows the SPEC's earlier "auto-applied single art direction with regeneration" posture for interactive runs: choosing from three named options is the cheapest moment to catch a wrong direction, and naming each one's risk is what makes the choice informed. | 2026-12-09 |
| 77 | **Ten questions minimum, always, before any change — including repair.** Reverses row 74's "repair asks zero" and the seven-question interactive total: every build, redesign and repair asks at least ten, in two batches of five, with "use defaults for the rest" available after batch one. Repair's ten are improvised toward scope and constraints — what must not change, what is broken, what proof exists — not art direction; the three named directions stay a build/redesign step. Answers already in the request or repo are surfaced and confirmed, never skipped silently. All seven banks extended to exactly ten questions. Cost: a slower start, and a user asked ten questions before a one-line fix may abandon — mitigated by the defaults escape hatch, the two-batch structure, and repair's questions being concrete scope questions a person can answer without design vocabulary. | Owner decision 2026-12-09: a repair that guesses its scope ruins work — it fixes the wrong section, deletes deliberate choices, or leaves the actual break alone. Row 74's evidence (weak-model runs assuming audience, tone and purpose) applies to repairs too, and the one-sentence scope confirmation that replaced asking proved to be the same guess in a shorter sentence. | 2026-12-09 |

---

## Rejected

| # | Proposal | Why rejected | Date |
|---|----------|--------------|------|
| R1 | An "engine" that prevents bad code from reaching disk | A skill pack cannot intercept file writes. Claiming it can would make the rules unenforceable theatre. | 2026-11-14 |
| R2 | Full-stack *application* scope (queues, multi-tenant authz, service boundaries, event sourcing) | Out of scope for a web pack. Deferred to future updates. | 2026-11-14 |
| R3 | A named-command layer (polish / bolder / quieter / distill) that pre-translates vague prompts | Duplicates the agent's own reasoning and adds maintenance. Revisit only if weak-model testing shows translation failing. | 2026-11-14 |

---

## Proposed, not yet approved

| # | Proposal | Waiting on |
|---|----------|------------|
| P1 | Capability is selected by an **install-time mode** (lean vs guided) instead of the pack trying to detect the model size. | Owner never confirmed. Detection is unreliable across harnesses, and small models are the worst judges of their own capability. |
| P2 | Guided mode inlines the worked examples; lean mode loads them on demand. | Same as P1. |

---

## Notes carried from the earlier planning session (not yet verified here)

- Governance charter v1.0 exists in that session and is treated as the current draft.
- Tech classifications: React 19, Tailwind v4, shadcn registry, DTCG 2025.10, WCAG 2.2 AA
  as primary profiles; Motion and Video.js 10 optional; Sonner as default notifications.
- Claimed but **not independently verified in this session**: Video.js 10 GA status,
  DTCG 2025.10 status, package versions. Re-check against registries before building.
- The earlier session's twelve-domain scope list conflicts with row 2. Row 2 wins; the
  domain list needs trimming to website depth.

---

## Reference MCPs researched (Nov 2026)

Free and agent-accessible: A1 Gallery, Made Good Designs (public MCP), and an open-source
Awwwards MCP. INSPO is the owner's preference.

Human-browsable only, so effectively unusable by an agent without scraping: Land-book,
Lapa Ninja, Godly, One Page Love, SiteInspire. Not candidates — scraping is slow, fragile
and runs into terms-of-service problems.

Per row 17, pick one default and one alternative, and confirm licences and terms before
listing either.

---

## Harness research (Nov 2026)

**DeepSeek Harness (`dsh`)** — open-source agent harness by DeepSeek, MIT, currently
developer preview (v0.1.5-alpha.1). Everything-is-a-plugin on Cordis; ships subagents, MCP,
a skill system and a web workbench. Its skill loader reads `SKILL.md` with required
`name` and `description` frontmatter (kebab-case), optional `whenToUse` and `metadata`, and
searches `.agents/skills` before user-level paths, one directory deep. Loading is
progressive: list → get.

**Consequence:** the `.agents/skills/<name>/SKILL.md` layout is the shared, harness-neutral
home for our content, and `AGENTS.md` at the project root is the map that points into it.
Don't build against dsh-specific plugin APIs while it's alpha.

**AGENTS.md support:** native in opencode, Cline, Roo Code, Goose, Zed, Amp, Copilot, and
Aider with one config line. Claude Code needs a symlink or pointer.

**Claude Code (verified Nov 2026):** loads skills only from `.claude/skills/` and
`~/.claude/skills/`, not `.agents/skills` — feature requests are open. It reads `CLAUDE.md`,
not `AGENTS.md`. Both gaps close with symlinks, and Claude Code dedupes a skill loaded
through more than one path, so nothing doubles up. Cline also reads `.claude/skills/`.

**Install commands an adapter will need:**

```
ln -s AGENTS.md CLAUDE.md
ln -s .agents/skills .claude/skills
```

---

## Collaboration notes

The owner plans by conversation, not by document dumps. Plain language, no numbered lists,
no headings in chat. Short sentences, one decision at a time, and a direct critique before
agreement. Write decisions to these files as they happen — the owner explicitly asked for
that, because the conversation does not survive context loss.
