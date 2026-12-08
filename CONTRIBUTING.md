# Contributing

This repository is the pack itself, not a project that uses it. If you are editing the pack, the
rules below apply to you before the pack's own map does.

## Before you change anything

```sh
npm install
python3 -m venv .venv && .venv/bin/pip install skills-ref
npm run verify
```

Green before and after. If a check fails, fix the cause — never relax the check to pass it.

## The shape of the repository

Four kinds of file, four jobs. Keep them separate or the drift starts.

- `AGENTS.md` — the map and the rules that always apply. Read on every turn by every harness, so it
  is capped: a rule needed on most jobs goes here, everything else goes somewhere else.
- `standards/` — the opinion: constraints and reasoning. No token values (those live in
  `tokens/`); a threshold may be restated for readability, but `rulesets/thresholds.json` is the
  copy the checker reads and the two must match.
- `.agents/skills/` — procedure. Ours are guardrails; borrowed ones are engines.
- `tokens/`, `rulesets/`, `scripts/` — values, thresholds and instruments.

## Install profiles

`./install.sh <project> [--profile=core|design|engineering|full] [--dry-run] [--yes]` links the
pack into a project without copying it. The default profile is `full`, which is the pre-profile
behaviour: everything the pack ships.

- `core` — the map and the things every job needs: `AGENTS.md`, `CLAUDE.md`, `DOMAINS/`,
  `.agents/skills/`, `standards/`, `tokens/`, `rulesets/`, `schemas/`, `scripts/`.
- `design` — core plus the design assets: `assets/{theme,section,motion,font,icons,manifest}`.
- `engineering` — core plus the engineering assets: `assets/{gate,config,security}`.
- `full` — core plus every `assets/` subtree, including ones added later.

`--dry-run` prints each planned operation as `would <action> <path>` and writes nothing — run it
before touching a project, or in CI. The installer is idempotent: a second run reports
`nothing to do`. A real file already in the project is never overwritten: it is reported as
`skipped <path> (exists; use --yes to replace)` and left alone unless `--yes` is given.

New asset subtrees join a profile automatically by their `assets/` prefix, so an added subtree
needs no installer change — name it so it falls in the right profile's prefixes above. The
profiles are proven by `npm run check:install` (part of `verify:full`).

## Adding a borrowed skill

The pack prefers borrowing to writing. A new skill is vendored, never reworded.

1. Confirm the licence in the upstream repository's own licence file. Permissive only (MIT,
   Apache-2.0, BSD). No licence means it cannot be vendored, however good it is.
2. Pin the commit. `git clone --depth 1`, then `git rev-parse HEAD`.
3. Copy the skill directory whole, including its `tests/` and references, so its own links and
   validators still work.
4. Add only frontmatter fields: `license`, and `metadata.pack` / `metadata.upstream`. Do not touch
   the body. If the pack's context requires different behaviour, append a section headed
   **Pack overlay** and say what it overrides.
5. Record it in `THIRD-PARTY.md` in the same commit.
6. Run `.venv/bin/agentskills validate .agents/skills/<name>` and the upstream's own validator if it
   has one.
7. Route it in `index.json` and name it in `AGENTS.md` and `README.md`. `npm run check:index`
   enforces all three.

## Writing our own skill

Only when no permissive upstream states the policy. Keep it under the skill's 500-line guidance,
lead with the procedure, and end with a worked example. Every claim it makes should be checkable by
something in `scripts/`, or it should say it isn't.

## Changing a threshold

`rulesets/thresholds.json` is the copy the checker reads. Change it there, then update the sentence
in `standards/` that cites it, in the same commit. A threshold that exists only in prose, or only in
code, is a future contradiction.

## Recording a decision

`DECISIONS.md` gets a row for anything that changes what the pack does — including what you
rejected and why. When a consequential decision had real alternatives, the row names them and
the reason each lost, in the same cell. If no alternative was weighed at the time, the row says
so; it does not invent a comparison after the fact. `OPEN-QUESTIONS.md` gets anything you
deliberately left alone. A question that disappears from both was never answered, only forgotten.

## Plans

A batch that is more than a one-line change gets a plan of record:
`plans/YYYY-MM-DD-<topic>.md`. A plan states its tasks with their ordering, the test-first
step wherever a check can fail before the fix exists, and a Review Focus section telling the
reviewer what to look hardest at. The status line at the top of a plan states what has
actually landed and is updated when the work lands — a plan that says "in progress" after its
work is merged is the same lie as any other unverified claim.

## Review

A batch is reviewed before it is pushed: one fresh-context reviewer, no shared context with
the author, dispatched over the batch's commit range. The reviewer reads the diff against the
plan, re-runs the checks the batch claims to pass, and returns a verdict — spec (does the
batch do what the plan says) and quality (approved, or findings to fix).

The verdict is recorded where it survives: the reviewer's findings and the reviewed diff go in
the working ledger under `.superpowers/sdd/<plan>/`; durable rulings get a `DECISIONS.md` row;
`RELEASE.md` carries the checkbox this section feeds. A batch with no review record is not done,
whatever its checks say.

## Tests

`scripts/self-test.mjs` asserts the measurement still detects nine known faults on a deliberately
broken page. If you change `measure.mjs`, run it. If you add a check, add a fault it should catch.

## Commit style

One change per commit, imperative subject, and no marketing in the message. If a commit changes a
claim, say which claim.
