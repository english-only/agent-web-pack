# Release checklist

Run through this before tagging. Every line is a command or an inspection, not a feeling.

## Gate

```sh
npm run verify          # tokens, skills, index, links, engine validator, sample HTML
npm run verify:full     # adds sample measurement, performance, comparison, the form endpoint check, the fixture self-test and the checker fault tests
```

Both must exit zero. If a check fails, fix the cause — never weaken the check to pass it.

## Review

- [ ] A fresh-context reviewer ran over the branch's commit range and its verdict is recorded in
      the working ledger (`.superpowers/sdd/<plan>/`) or `tests/results/`.
- [ ] Critical and Important review findings are fixed or ledgered — not parked in prose.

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
- [ ] `karpathy-guidelines` is redistributed on upstream's README and manifest MIT declarations
      (author named there). If upstream publishes a formal `LICENSE`, record it in
      `THIRD-PARTY-LICENSES.md`.
- [ ] No fixture ships third-party images; `fixtures/*/.work/` is gitignored.

## Install

```sh
mkdir /tmp/install-check && ./install.sh /tmp/install-check
cd /tmp/install-check && node scripts/measure.mjs 2>&1 | head -2   # resolves, prints usage
```

- [ ] Links created, real files untouched, second run reports nothing to do.
- [ ] Every link resolves and every skill validates.

## Documentation

- [ ] `README.md` route table matches `AGENTS.md` (`check:index` verifies every routed skill is
      named in both files; that the two tables agree beyond that is a human read).
- [ ] `CHANGELOG.md` describes this version's actual changes.
- [ ] `DECISIONS.md` has no decision that contradicts the tree.
- [ ] `OPEN-QUESTIONS.md` contains only questions that are genuinely open.

## Tag

A release is the tag, not the CHANGELOG heading. When the checklist is green and the branch is
reviewed, record the release in the ledger — date, commit range, review note — and tag its
last commit:

```sh
git tag -a v1.2.0 -m "1.2.0"
```

Every version from 1.2.0 on gets a matching `v…` tag, so `git tag` and the CHANGELOG agree going
forward. v1.2.0 itself was tagged 2026-11-19, after the fact, when the audit found this step had
never produced its artifact; the 1.0.0 and 1.1.0 headings stay untagged rather than being
backfilled blind. Versions after 1.2.0 are tagged at the release, not retroactively.
