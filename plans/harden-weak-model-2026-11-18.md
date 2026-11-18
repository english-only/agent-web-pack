# Plan: harden the pack after the weak-model runs

**Origin.** Three free-model runs on 2026-11-18 (evidence in `tests/results/`, summary in
`OPEN-QUESTIONS.md` item 3) exposed three pack failures: content honesty is advisory rather than
binding, `compare.mjs` reads a repair's small score with redesign words, and a globally installed
engine was loaded over the vendored default. The master-branch commit `4459999` already carries the
first layer of fixes (`--route repair` in `scripts/compare.mjs`, the content gate and the engine
rule in `AGENTS.md`, ledger rows 67–69). This plan finishes the job where the agent actually reads
it: the route files, the gate, and the evidence.

**Worktree.** `/home/raghav/.local/share/opencode/worktree/c3a1d8/harden-weak-model`, branched from
master at `4459999`. BASE for every task: `4459999`.

## Global constraints

- Never weaken a check, skip a test, or add a suppression to get green. Fix the cause.
- No new dependencies. No new thresholds outside `rulesets/thresholds.json` (none of these tasks
  add thresholds).
- The pack's voice: declarative policies in `standards/`, procedures in skills, numbers in
  `rulesets/`. No threshold values in prose files.
- Commit style: imperative one-line messages, no push (the controller pushes after the final
  review). Sign-off lines are not used in this repo.
- `npm run verify` must exit 0 at the end of every task; `npm run verify:full` at the end of Task 4.
- Vendored skill bodies are not edited (upstream property); only our own files and our own
  frontmatter/overlay-labelled sections change.

## Pre-flight scan

| Pair | What one produces against what the other consumes | Finding |
|---|---|---|
| T1 ↔ T2/T3 | T1 touches `fixtures/README.md` and `tests/results/*.md`; T2 touches `standards/content.md` + `.agents/skills/visual-polish/SKILL.md`; T3 touches `package.json` + `README.md`. No shared files. | Clean |
| T1 self | Copies three PNGs, edits two results docs + one fixtures doc. Risk: `check:links` treats image paths in backticks as repo-relative — use markdown image/link syntax, not bare backtick paths, or verify the checker resolves them. | Ruled: reference images as `![…](compare-weak-flint.png)` relative links, which the checker resolves. |
| T2 self | Adds policy text to two files already routed from `index.json`. Risk: contradicting `AGENTS.md` wording. | Ruled: T2 quotes the same rule and defers to `AGENTS.md` as the always-loaded statement; the files carry the route-level application, not a second authority. |
| T3 self | Extends `check:compare`. Risk: the existing self-test greps for `'0% of'` with default route; adding a second assertion must not break it. | Ruled: keep the existing assertion verbatim, append a second `--route repair` assertion; the script must exit non-zero if either fails. |

## Tasks

### Task 1: Put the weak-model evidence images in the repo

Copy `/tmp/opencode/wm-redesign-compare.png` → `fixtures/generic-landing/compare-weak-flint.png`,
`/tmp/opencode/wm-redesign-b-compare.png` → `fixtures/generic-landing/compare-weak-glm.png`,
`/tmp/opencode/wm-mobile-compare.png` → `fixtures/generic-landing/compare-weak-mobile.png`.
Reference each from its results document (`tests/results/weak-model-redesign-flint-2026-11-18.md`,
`weak-model-redesign-glm-2026-11-18.md`, `weak-model-mobile-flint-2026-11-18.md`) and from
`fixtures/README.md`, so the CHANGELOG sentence "Compare images and raw findings kept alongside"
becomes true. Run `npm run check:links` and `npm run verify`; both must pass.

### Task 2: Bind content honesty where the redesign route reads it

`standards/content.md` gains the done-gate policy in its own voice: placeholder tells and invented
proof are faults, a redesign may not be claimed done while they remain, and only a person's explicit
decision to keep the copy closes them (recorded as a declined failure, still shown). The
`.agents/skills/visual-polish/SKILL.md` guardrail carries the same requirement as a step in its
review order, so a redesign agent loading only the route files hits it without reading `AGENTS.md`.
Both defer to `AGENTS.md` as the always-loaded statement; neither invents a second threshold.
`npm run verify` must pass.

### Task 3: Gate the repair reading

`npm run check:compare` currently proves the redesign verdict on a zero-change pair. Add a second
assertion in the same style: `node scripts/compare.mjs samples/landing/index.html
samples/landing/index.html --out /tmp/compare-repair-self.png --route repair | grep -q 'surgical'`.
Keep the existing assertion verbatim; the script exits non-zero if either fails. Document `--route`
in `README.md`'s "Did the change actually happen?" section with the two readings, and in the
`RELEASE.md` gate line if it names check:compare. Run `npm run verify`.

### Task 4: Full gate in the worktree

`npm install` (if the background install did not finish), then `npm run verify:full` end to end.
Record exit code and the tail of output. If anything fails, fix at the cause — no threshold edits,
no test weakening. Commit the plan file with the final state.

## Out of scope

- Re-running weak-model tests (done; evidence recorded).
- INP measurement, install-mode split, the karpathy licence question (owner decisions).
- Any change to vendored skill bodies or upstream pins.
