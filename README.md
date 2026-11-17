# Agent Web Pack

A source of truth for building websites well, for AI coding agents. It gives an agent the
standard, the procedure and the measurement for the jobs people actually ask for, so it
doesn't have to improvise them.

It advises. It has no hooks and cannot block an edit. Its material is short, pinned where it
is borrowed, and measurable where it makes a claim.

## What it covers

Eight routes, in the user's words rather than ours:

| Someone says | The agent loads |
|---|---|
| "make it pop", "it looks generic", "make it premium" | `taste-engine` (design engine) + `visual-polish` (guardrails and measurement) |
| "the spacing is off", "too cramped", "the grid is broken" | `wensity-layout` (borrowed) + the visual standard |
| "the hierarchy is wrong", "something feels off" | `visual-polish` + the content and visual standards |
| "it looks bad on my phone", "it scrolls sideways" | `fix-mobile-layout` + the responsive standard |
| "my contact form doesn't work", "add a contact form" | `wire-a-form` + the form standard |
| "help me rank on Google", "the link preview looks bad" | `get-found-on-google` + the SEO standard |
| "keyboard users can't use it", "WCAG", "alt text is missing" | `check-accessibility` + the accessibility standard |
| "make it feel premium", "give me ideas", "more editorial" | `choose-a-direction` + the inspiration standard |
| "pick a font", "the type looks cramped" | `wensity-typography` (borrowed) |
| "write the copy", "it sounds like an AI wrote it" | `wensity-ui-copy` (borrowed) |
| "add a feature", "fix the bug", "refactor this" | `karpathy-guidelines` (borrowed) |

Anything else — authentication, payments, CMS wiring, deployment, databases, whole-site
performance budgets — the agent is told to say it isn't covered and fall back to the
project's own conventions.

## Install

```sh
./install.sh /path/to/your/project     # or ./install.sh .
```

It links `AGENTS.md`, `CLAUDE.md`, `.claude/skills`, `.agents/skills`, `standards/`, `tokens/`,
`rulesets/`, `scripts/` and `schemas/` into the project, and writes a Cursor rule. Real files
are never overwritten, and the command is safe to re-run. Nothing is copied, so there is no
second copy to drift — the project points at this one.

Works with opencode, Claude Code, Cline, Roo Code, Goose, Aider and DeepSeek Harness. Aider
needs one line in `.aider.conf.yml`: `read: AGENTS.md`.

The installer verifies that every link resolves and that every skill passes the Agent Skills
spec. It cannot verify that a particular harness picks them up; that is a per-harness check.

## Layout

```
AGENTS.md        the map: what people say → what to load, plus the rules that always apply
index.json       the same map, machine-readable, for search rather than reading
standards/       the opinion: constraints and reasoning, per domain
.agents/skills/  the procedure: what to do, in what order, with a worked example
tokens/          the default scale to propose when a project has none
rulesets/        the thresholds the measurement enforces
scripts/         measurement and validation
fixtures/        test pages with a recorded before-state
schemas/         vendored DTCG 2025.10 schema, so checks run offline
```

## Verify

```sh
npm install
python3 -m venv .venv && .venv/bin/pip install skills-ref
npm run verify
```

That checks the tokens against the DTCG schema, every skill against the Agent Skills
specification, the index against the files it points at, and the HTML of every fixture with
`html-validate`.

```sh
./fixtures/generic-landing/fetch.sh   # once; clones the pinned fixture
npm run selftest
```

`selftest` is the part that matters: it runs the measurement against a deliberately broken
page and asserts that nine known faults are still detected. A checker that reports nothing is
indistinguishable from a clean page.

## Measuring a page

```sh
node scripts/measure.mjs <url|file>            # 1440, 390 and 320
node scripts/measure.mjs <url|file> --width 768
node scripts/measure.mjs <url|file> --seo
```

Reports distinct type sizes and the steps between them, characters per line, section spacing
tiers, every failing contrast pair with its ratio, how many saturated colours are acting as
accents, heading order, horizontal overflow, targets under 44px, unlabelled fields, missing
`alt`, images without dimensions, and animation that survives `prefers-reduced-motion`.

With `--seo` it also checks title and description length, canonical, Open Graph and Twitter
card tags.

Exits non-zero when a threshold breaks. The thresholds themselves live in
`rulesets/thresholds.json`, so the prose and the checker can't drift apart silently.

## Did the change actually happen?

```sh
node scripts/compare.mjs before.html after.html --out compare.png
```

Renders both at the same width, saves a side-by-side image, and reports the share of the first
screen that changed. Under ten percent nobody would notice; under thirty-five it is a tidy-up,
not a redesign. The number is a proxy — the image is the evidence.

## Provenance

Borrowed material is pinned and attributed in `THIRD-PARTY.md`. Three skills are borrowed, all
MIT; nothing borrowed is reworded and republished as ours.

## Status

Version 1.1.0. Ten routes — four written here, six borrowed — with a measurement layer
behind every claim that can be measured, two samples that pass those measurements, and a gate
that checks the checker. Not covered on purpose: auth, payments, CMS, deployment, databases,
whole-site performance budgets.
