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

**Policy.** Discovery runs on build and redesign routes only. A repair asks zero
questions: fix the named defect, then confirm the scope in one sentence afterwards.
Interrogating someone before fixing a broken layout is the failure mode, not thoroughness.

**Policy.** The route decides whether discovery runs; the manifest proves the answers were
used. Every answer writes a named `DESIGN.md` field — `brief.purpose`, `brief.pages`,
`brief.deadline` and friends. A question whose answer sets nothing is a defect, not a
nicety, and the utilisation gate catches it.

## How many

**Policy.** Five-ish is the common case. Ten is the ceiling, and it exists for a genuinely
ambiguous greenfield build — it is never the target. Long interrogation is where small
models stall and non-technical people abandon.

**Policy (bridge to the engine).** The vendored `taste-engine` asks one style question and
its own reference says "do not ask broad questionnaires". This module overrules that for
build and redesign, narrowly: the engine's style question stays first, up to three topic
questions follow it in one batch, and the interactive total stays at seven. Only a
genuinely ambiguous greenfield build escalates to two batches of five — the full ten. The
ruling is recorded in `standards/inspiration.md` and `DECISIONS.md`, so the engine's text
and this file never silently disagree.

**Policy.** Batch one covers the brief: purpose, audience, industry, tone, success
criterion. Batch two covers execution: scale, constraints, content availability, pages,
integrations, must-keeps, deadline. After the first batch, "use defaults for the rest" is
always on the table — name which defaults were applied and move on. A batch is skipped
entirely when the answers are already in the repo or in the request itself.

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

**Policy.** Before any visual work, present three named directions derived from the brief.
Each states four things in plain language:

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

**Policy.** Ask nothing. Apply defaults, state the assumptions in one place up front, and
list them again at the end for correction. No stalling, no fabricated consent, and no
pretending a default was a decision someone made.

## The gate

**Standard.** `node scripts/discover-lint.mjs` validates every bank against
`schemas/question.json` and the quality rules: no yes/no questions, four distinct options,
`default` present in the options, no repeated topic in the same batch and domain, `sets`
pointing at a field that exists in the DESIGN.md template's brief block, and at most ten
questions per domain. Exit 0 is clean, 1 has findings, 2 is a broken run.
`node scripts/test-discovery.mjs` proves the gate still catches each rule — a checker
that silently stops detecting is the failure this pack exists to prevent.
