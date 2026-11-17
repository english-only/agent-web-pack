# Agent Web Pack

A source of truth for building websites well, for AI coding agents. It is a curated collection
with thin bridges: the design, layout, type, copy, SEO, accessibility and performance knowledge
comes from third-party skills, and this pack supplies the routing, the guardrails and the
measurement that keep them honest.

It advises. It has no hooks and cannot block an edit.

## What it covers

Eleven routes, in the user's words rather than ours:

| Someone says | The agent loads |
|---|---|
| "make it pop", "it looks generic", "make it premium" | `taste-engine` (design engine) + `visual-polish` (guardrails) |
| "the hierarchy is wrong", "something feels off" | `visual-polish` + the content and visual standards |
| "spacing is off", "too cramped", "the grid is broken" | `wensity-layout` (borrowed) + the visual standard |
| "it looks bad on my phone", "it scrolls sideways" | `fix-mobile-layout` + the responsive standard |
| "my contact form doesn't work", "add a contact form" | `form-ux-skill` (borrowed) + `wire-a-form` + the form standard |
| "help me rank on Google", "the link preview looks bad" | `seo` (borrowed) + the SEO standard |
| "it's slow", "page speed", "core web vitals" | `core-web-vitals` + `performance` (borrowed) + the performance standard |
| "keyboard users can't use it", "WCAG" | `accessibility` (borrowed) + the accessibility standard |
| "pick a font", "text is cramped" | `wensity-typography` (borrowed) |
| "write the copy", "sounds like an AI wrote it" | `wensity-ui-copy` (borrowed) |
| "add a feature", "fix the bug", "refactor this" | `karpathy-guidelines` (borrowed) |

Anything else — authentication, payments, CMS wiring, deployment, databases — the agent is told
to say it isn't covered and fall back to the project's own conventions.

## How it is put together

Two kinds of file. A **borrowed engine** decides what to make: `taste-engine` for direction, the
Wensity trio for layout, type and copy, `form-ux-skill` for forms, `seo` and `accessibility` and
`performance` for the plumbing, `karpathy-guidelines` for how to change code. A **guardrail** is
ours and decides whether the result holds: the content check, the standards, and the measurement.

Thirteen skills: ten borrowed (all MIT, pinned in `THIRD-PARTY.md`), three written here —
`visual-polish`, `fix-mobile-layout`, `wire-a-form` — because no permissive upstream states those
policies.

## Install

```sh
./install.sh /path/to/your/project     # or ./install.sh .
```

Links `AGENTS.md`, `CLAUDE.md`, `.claude/skills`, `.agents/skills`, `standards/`, `tokens/`,
`rulesets/`, `scripts/` and `schemas/` into the project, and writes a Cursor rule. Real files are
never overwritten, and the command is safe to re-run. Nothing is copied, so there is no second
copy to drift.

Works with opencode, Claude Code, Cline, Roo Code, Goose, Aider and DeepSeek Harness. Aider needs
one line in `.aider.conf.yml`: `read: AGENTS.md`.

## Layout

```
AGENTS.md        the map: what people say → what to load, plus the rules that always apply
index.json       the same map, machine-readable
standards/       the opinion: constraints and reasoning, per domain
.agents/skills/  engines and guardrails, one folder each
tokens/          the default scale to propose when a project has none
rulesets/        the thresholds the measurement enforces
scripts/         measurement, comparison and validation
samples/         two pages that pass the pack's own checks
fixtures/        test pages with a recorded before-state
schemas/         vendored DTCG 2025.10 schema
```

## Verify

```sh
npm install
python3 -m venv .venv && .venv/bin/pip install skills-ref
npm run verify
```

Checks the tokens against the DTCG schema, every skill against the Agent Skills specification, the
index against the files it points at, the vendored engine against its own validator, and the sample
HTML.

```sh
./fixtures/generic-landing/fetch.sh   # once
npm run verify:full
```

`verify:full` adds the samples' measurements and a self-test asserting the checker still detects
nine known faults on a deliberately broken page.

## Measuring a page

```sh
node scripts/measure.mjs <url|file>            # 1440, 390 and 320
node scripts/measure.mjs <url|file> --seo
```

Reports type sizes and steps, characters per line, spacing tiers, failing contrast pairs with
ratios, accent count, heading order, overflow, tap targets, unlabelled fields, missing `alt`,
images without dimensions, and animation under `prefers-reduced-motion`. `--seo` adds title,
description, canonical and share cards. Thresholds live in `rulesets/thresholds.json`.

## Did the change actually happen?

```sh
node scripts/compare.mjs before.html after.html --out compare.png
```

Renders both at the same width, saves a side-by-side image, and reports the share of the first
screen that changed. Under ten percent nobody would notice; under thirty-five it is a tidy-up, not
a redesign. The number is a proxy; the image is the evidence.

## Is it slow?

```sh
node scripts/perf.mjs <url|file> [--width 390]
```

Cold-cache lab measurement: TTFB, FCP, LCP, CLS, transfer weight split by type, JS weight and DOM
size, against the budgets in `rulesets/thresholds.json`. INP is reported as unmeasured, because it
needs real interaction and a guess would be worse than a gap.

On the original landing fixture it reports 17.4MB of images and 332KB of JavaScript — a real
finding that no design review would have surfaced.

## Provenance

Ten skills are borrowed, all MIT, each pinned to a commit in `THIRD-PARTY.md` and kept verbatim
apart from frontmatter metadata. Two skills that were recommended but not vendored are recorded
there with the reason.

## Status

Version 1.2.0. Eleven routes, thirteen skills, a measurement layer, two passing samples, and a CI
gate. Known gap: performance is taught but not measured by the pack's own tooling.
