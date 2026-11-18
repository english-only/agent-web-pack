# Release checklist

Run through this before tagging. Every line is a command or an inspection, not a feeling.

## Gate

```sh
npm run verify          # tokens, skills, index, links, engine validator, sample HTML
npm run verify:full     # adds sample measurement, performance, comparison, fixture self-test
```

Both must exit zero. If a check fails, fix the cause — never weaken the check to pass it.

## Content

- [ ] Every skill passes `agentskills validate` (covered by `verify`).
- [ ] Every route in `index.json` points at files that exist (covered by `verify`).
- [ ] Every skill is routed and named in `AGENTS.md` (covered by `verify`).
- [ ] No phrase is claimed by two routes (covered by `verify`).
- [ ] `AGENTS.md` still fits on one screen and a half; it is read on every turn.
- [ ] The "not covered" list matches `index.json`'s `notCovered`.

## Samples

- [ ] `samples/landing` and `samples/form` pass `measure --seo` with no broken threshold.
- [ ] `scripts/perf.mjs` reports no exceeded budget on both samples.
- [ ] `scripts/compare.mjs` compared against itself reports 0%, proving the tool runs, and
      `--route repair` on the same pair reports the repair reading (surgical), proving the second
      route reads the score the other way round.
- [ ] `node samples/form/server.js` accepts a valid submission, returns 422 with field errors
      for an invalid one, and writes the notification.
- [ ] `html-validate` passes on every sample.

## Provenance

- [ ] Every borrowed file appears in `THIRD-PARTY.md` with licence and commit (enforced: `check:skills`
      fails a vendored skill that is unrecorded or has no licence notice).
- [ ] `npm run check:drift` shows no pin behind upstream, or the movement is recorded as accepted.
- [ ] No borrowed asset has been silently reworded.
- [ ] The DTCG schema ships with its W3C notice (`schemas/LICENSE-dtcg.txt`).
- [ ] `karpathy-guidelines` still has no upstream licence file. Confirm one, or drop the skill,
      before redistributing outside a private repository.
- [ ] No fixture ships third-party images; `fixtures/*/.work/` is gitignored.

## Install

```sh
mkdir /tmp/install-check && ./install.sh /tmp/install-check
cd /tmp/install-check && node scripts/measure.mjs 2>&1 | head -2   # resolves, prints usage
```

- [ ] Links created, real files untouched, second run reports nothing to do.
- [ ] Every link resolves and every skill validates.

## Documentation

- [ ] `README.md` route table matches `AGENTS.md` (counts are checked; wording is a human read).
- [ ] `CHANGELOG.md` describes this version's actual changes.
- [ ] `DECISIONS.md` has no decision that contradicts the tree.
- [ ] `OPEN-QUESTIONS.md` contains only questions that are genuinely open.
