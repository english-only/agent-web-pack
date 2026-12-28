# Discovery

The questions asked before work starts, and what happens to the answers. Procedure only:
the banks, the schema and the gate are the assets (`questions/`, `schemas/question.json`,
`scripts/discover-lint.mjs`), and the answers land in the `brief:` block of `DESIGN.md`.

Labelled as everywhere else in `standards/`:

- **Standard** — an external requirement.
- **Policy** — our rule.
- **Heuristic** — a good default with legitimate exceptions.

---

## When to ask

**Policy.** Discovery runs before any change on a build or a redesign, and the count is
**at least ten, always** — not a ceiling reached only by ambiguous builds. The answers
land in the `brief:` block of `DESIGN.md`, where the utilisation gate proves they were
used: every answer writes a named field (`brief.purpose`, `brief.pages`, `brief.deadline`
and friends). A question whose answer sets nothing is a defect, not a nicety.

**Policy — reversed 2026-12-09 (owner decision, DECISIONS.md row 77).** A repair asks
ten questions too. The earlier rule — "a repair asks zero; fix the named defect" — is
withdrawn, because a repair that guesses its scope ruins work: it "fixes" the wrong
section, deletes a thing that was deliberate, or leaves the actual break alone. Repair
questions still come from the banks, but they are improvised toward **scope and
constraints rather than art direction**: what must not change (`must_keep`), what is
broken and where it shows (`content`, `pages`), what proof exists that it worked before
(`scale`, `success`), and what the fix may not disturb (`constraints`). The three
named directions below stay a build/redesign step; a repair does not present them.

## How many

**Policy.** At least ten, always, before any change — in two batches of five. Batch one
covers the brief: purpose, audience, industry, tone, success criterion. Batch two covers
execution: scale, constraints, content availability, pages, integrations, must-keeps,
deadline. After the first batch, **"use defaults for the rest" is always on the table** —
name which defaults were applied and move on. That escape hatch, not a lower count, is
what keeps ten from becoming an interrogation.

**Policy.** A request or the repo may already answer a question. It is still asked:
surfaced with the found answer marked, for one-tap confirm or correct. Ten confirmed
answers is the point — skipping silently is how a wrong assumption survives.

**Policy (bridge to the engine).** The vendored `taste-engine` asks one style question
and its own reference says "do not ask broad questionnaires". This module overrules that
for build and redesign: the engine's style question stays first, inside batch one, and
the interactive total is ten. The earlier narrower overrule (seven total) is withdrawn
by the same owner decision — DECISIONS.md rows 74 and 77 record both ends of the change,
and `standards/inspiration.md` carries the same ruling so the engine's text and this
file never silently disagree.

## How to ask

**Policy.** Four distinct, plausible options plus "you decide". "You decide" resolves to
the question's `default` and marks an assumption — stated, never silent. No yes/no
questions, no leading options, and no two questions fishing for the same answer.

**Policy.** Coverage is fixed; wording is improvised. Ask from the topic schema, drawing
on `questions/<domain>.json` for the loaded domain, but write the words for this person and
this project. That is how questions stay fresh without repeating or leaving gaps. A bank
that fails `discover-lint.mjs` does not ship.

**Heuristic.** A person who answers a question with a story has answered it. Do not make
them pick an option when the story already names one — reflect it back in one line and
record which option (or which default) it lands on.

## Three directions, in business terms

**Policy.** Before any visual work on a build or redesign, present three named
directions derived from the brief. Each states four things in plain language:

- what it feels like — three to five adjectives;
- why it fits this business;
- where it could work against them;
- what can be extended later (motion, imagery, editorial depth).

The person picks one; the manifest locks it as `brief.chosen_direction`. Naming the risk
("where it could work against them") is not hedging — it is what makes the choice
informed rather than decorative.

**Policy.** Auto-applying a single direction happens only in non-interactive runs, where
the choice is declared and reversible. An interactive run does not skip the choice.

## Non-interactive runs

**Policy.** Ask nothing. Apply defaults, state the assumptions in one place up front,
and list them again at the end for correction. No stalling, no fabricated consent, and
no pretending a default was a decision someone made.

## The gate

**Standard.** `node scripts/discover-lint.mjs` validates every bank against
`schemas/question.json` and the quality rules: no yes/no questions, four distinct options,
`default` present in the options, no repeated topic in the same batch and domain, `sets`
pointing at a field that exists in the DESIGN.md template's brief block, and at most ten
questions per domain. Exit 0 is clean, 1 has findings, 2 is a broken run.

**Policy.** The shipped banks hold exactly ten each — five batch-one questions (one per
brief topic) and five batch-two. That makes the lint's ceiling of ten and the "at least
ten" policy meet exactly: a bank cannot fall short, and an eleventh question would trip
the ceiling and must be reported, not added silently. Twelve topic slots exist (five
brief topics, seven execution topics); ten is where the two rules meet.
`node scripts/test-discovery.mjs` proves the gate still catches each rule — a checker
that silently stops detecting is the failure this pack exists to prevent.
