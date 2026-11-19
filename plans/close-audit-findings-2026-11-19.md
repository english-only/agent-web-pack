# Plan: close the audit findings (skill-pack conformance)

**Origin.** Three read-only audits on 2026-11-19 ran the whole project through the superpowers
skill pack (writing-skills; test-driven-development + verification-before-completion; the process
skills). Findings saved at `.superpowers/sdd/harden-weak-model-2026-11-18/audit-{writing-skills,
tdd-verification,process}.md`. This plan implements every Critical and Important finding and the
Minor ones that are cheap; anything owner-gated stays out.

**Branches from master after the harden plan merges.** BASE: recorded at execution start.

## Global constraints

- Never weaken a check, skip a test, or add a suppression to get green. Fix the cause.
- Test-first ordering: the assertion that catches a fault is written before the fix that makes it pass.
- No new dependencies. No new thresholds outside `rulesets/thresholds.json` (a `skills` block there
  is allowed — checkers may read it like measure/perf do).
- Vendored skill **bodies** are upstream property; frontmatter is editable (provenance rows in
  `THIRD-PARTY.md` must be updated in the same commit when frontmatter changes what they record).
- The pack's voice: declarative policies in `standards/`, procedures in skills, numbers in `rulesets/`.
- Commit style: imperative one-line messages, no push (controller pushes after the final review).
- `npm run verify` exit 0 at the end of every task; `verify:full` at the end.

## Pre-flight scan

| Pair | Sharing | Finding |
|---|---|---|
| T1 ↔ T2 | Both touch package.json: T1 adds `check:gatefail`; T2 edits `check:compare`. | Ruled: T1 owns the `check:gatefail` line only; T2 owns `check:compare` and `self-test.mjs`. Sequence T1 before T2; never dispatched together. |
| T2 ↔ T3 | T2 touches `measure.mjs`; T3 touches `check-skills.mjs`. | Clean. |
| T3 ↔ vendored frontmatter | `THIRD-PARTY.md` rows describe vendored copies. | Ruled: description edits to vendored skills update the "Modified" cell of their row in the same commit. |
| T4 ↔ everything | Docs only; runs last so it records what actually shipped. | Clean. |
| T5 ↔ T1 | T5 touches `fetch.sh` + fixture docs; T1 touches checkers. | Clean. |

Ruling on the audit finding "measure hidden overflow structurally near-unreachable": removing the
dead duplicate verdict is cleanup, not weakening — the real overflow check stays and self-test keeps
asserting overflow detection. Cost if wrong: a regression class loses a redundant label; the
primary verdict still catches it.

## Tasks

### Task 1: The checkers can fail on demand (negative-path testing)

Parameterize `scripts/check-links.mjs`, `check-index.mjs`, `check-skills.mjs`, `check-tokens.mjs`
to accept an optional root argument (default: the repo, behaviour unchanged). Write
`scripts/test-gate.mjs`: builds a scratch tree under /tmp/opencode with known faults (broken link,
duplicate phrase, unrouted skill, missing licence, invalid token JSON, schema-invalid token), runs
each checker against the scratch root, asserts exit 1 plus the right failure message for each.
Wire as `check:gatefail` into `verify:full`. Test-first: test-gate written against the *current*
scripts must fail where parameterization is missing, then pass after.

### Task 2: The instruments' verdicts are themselves tested

(a) self-test asserts `measure.mjs` **exits 1** on the broken fixtures, not just prints findings;
(b) `perf.mjs` fails loudly when the `performance` block is missing from `rulesets/thresholds.json`
(replace the `{}` default) — with a test; (c) a generated heavy page in /tmp/opencode (large inline
image) proves `perf.mjs` reports a breach with exit 1 — with a test; (d) `check:compare` gains a
different-pages assertion (samples/landing vs samples/form at 1440 — expect a high percent and a
redesign-band verdict, proving render+diff actually runs); (e) remove measure's near-unreachable
hidden-overflow duplicate verdict, recording the ruling in DECISIONS. All test-first.

### Task 3: Skills meet the writing-skills standard, and the gate enforces it

Extend `scripts/check-skills.mjs`: parse frontmatter properly (no `split('---')`), enforce a
description length ceiling read from `rulesets/thresholds.json` (new `skills.descriptionMaxChars`:
1024, the spec's own bound), require a "Use when/Use for" trigger clause in descriptions of
non-vendored skills, require `version` in every skill's frontmatter, and resolve repo-relative
paths mentioned in skill bodies. Then fix the skills test-first (gate red → edits → green):
taste-engine's description becomes trigger-only (target under 500 chars; behavioural sentences
move out of the description); karpathy-guidelines leads with its Use-when clause; the addyosmani
set's trigger clause leads; form-ux-skill gains a `version`; visual-polish names `taste-engine`
and compresses about 150 words; wire-a-form gains a rationalization table and red-flags list.
Update the `THIRD-PARTY.md` "Modified" cells for any vendored frontmatter changed.
`agentskills validate` plus `npm run verify` green.

### Task 4: The pack's own process contract exists

CONTRIBUTING.md: a "Review" section (fresh-context review of every batch before push, verdict
recorded in the ledger or tests/results/), an "Alternatives considered" clause for decision rows,
and the `plans/YYYY-MM-DD-<topic>.md` convention with the status-line rule. RELEASE.md: the review
checkbox, a tagging step, the gate line mentions check:form, and "counts are checked" corrected to
what check-index actually does. BUILD-PLAN.md: status line corrected, file marked as a historical
snapshot at 1.2.0. DECISIONS.md: restore missing row 15, repair malformed row 44. tests/README.md:
include `tests/results/`. OPEN-QUESTIONS.md: a progress note on item 1, new rows for the three
un-tied failure notes (pre-existing-failure scoping, interrupted-run marker, the over-built SMTP
note), and the five alternatives notes on ledger rows 2, 9, 20, 25, 36. AGENTS.md's "Its material
is checked" line narrowed to what the gate checks.

### Task 5: Fixture reproducibility

`fetch.sh` verifies the checkout matches the pinned commit (`d87c4b9…`) and fails otherwise.
Fixture README and RESULTS wording updated so the recorded before-state is honest about being the
raw template (the build note either becomes what CI actually does or is removed). Run
`verify:full` at the end.

## Out of scope (owner-gated or separate)

- Publishing/visibility, the karpathy-guidelines licence question, INP, the install-mode split,
  weak-model re-runs. A release tag is created and pushed with the final batch, recording the
  release the checklist describes.
