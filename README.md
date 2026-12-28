# Agent Web Pack

A source of truth for building websites well, for AI coding agents. It is a curated collection
with thin bridges: the design, layout, type, copy, SEO, accessibility and performance knowledge
comes from third-party skills, and this pack supplies the routing, the guardrails and the
measurement that keep them honest.

It advises. It has no hooks and cannot block an edit.

## What it covers

Fifteen routes, in the user's words rather than ours:

| Someone says | The agent loads |
|---|---|
| "build me a landing page", "I need a website" | `taste-engine` + the content and visual standards |
| "make it pop", "it looks generic", "make it premium" | `taste-engine` (design engine) + `visual-polish` (guardrails) |
| "the hierarchy is wrong", "something feels off" | `visual-polish` + the content and visual standards |
| "spacing is off", "too cramped", "the grid is broken" | `wensity-layout` (borrowed) + the visual standard |
| "it looks bad on my phone", "it scrolls sideways" | `fix-mobile-layout` + the responsive standard |
| "my contact form doesn't work", "add a contact form" | `form-ux-skill` (borrowed) + `wire-a-form` + the form standard |
| "help me rank on Google", "the link preview looks bad" | `seo` (borrowed) + the SEO standard |
| "it's slow", "page speed", "core web vitals", "fix LCP" | `core-web-vitals` + `performance` (borrowed) + the performance standard |
| "audit my site", "what should I fix first" | `web-quality-audit` (borrowed) |
| "keyboard users can't use it", "WCAG" | `accessibility` (borrowed) + the accessibility standard |
| "pick a font", "text is cramped" | `wensity-typography` (borrowed) |
| "write the copy", "sounds like an AI wrote it" | `wensity-ui-copy` (borrowed) |
| "add a feature", "fix the bug", "refactor this" | `karpathy-guidelines` (borrowed) |
| "is this done", "did you verify", "fake testimonials", "out of scope" | `content-honesty` (ours), with the vendored `content-trust` and `launch-verification` alongside it, plus the provenance and scope-dodge checkers |

Anything else — authentication, payments, CMS wiring, deployment, databases — the agent is told
to say it isn't covered and fall back to the project's own conventions.

## How it is put together

Two kinds of file. A **borrowed engine** decides what to make: `taste-engine` for direction, the
Wensity trio for layout, type and copy, `form-ux-skill` for forms, `seo` and `accessibility` and
`performance` for the plumbing, `karpathy-guidelines` for how to change code. A **guardrail** is
ours and decides whether the result holds: the content check, the standards, and the measurement.

Sixteen skills: eleven borrowed and pinned in `THIRD-PARTY.md`, four written here —
`visual-polish`, `fix-mobile-layout`, `wire-a-form` and `content-honesty` — because no permissive
upstream states those policies, plus `agent-web-pack` for adoption.

## Install

```sh
./install.sh /path/to/your/project                      # full profile
./install.sh /path/to/your/project --profile=core       # map + skills only
./install.sh /path/to/your/project --dry-run            # show what would change
```

Profiles are `core`, `design`, `engineering` and `full`. The installer merges rather than overwrites,
never deletes a directory holding your files, and refuses system paths and `$HOME`.

Links `AGENTS.md`, `CLAUDE.md`, `.claude/skills`, `.agents/skills`, `standards/`, `tokens/`,
`rulesets/`, `scripts/` and `schemas/` into the project, and writes a Cursor rule. Real files are
never overwritten, and the command is safe to re-run. Nothing is copied, so there is no second
copy to drift.

Works with opencode, Claude Code, Cline, Roo Code, Goose, Aider and DeepSeek Harness. Aider needs
one line in `.aider.conf.yml`: `read: AGENTS.md`.

## Layout

```
AGENTS.md        the map: what people say → domain card + what to load (59 lines, read every turn)
index.json       the same map, machine-readable, with a domain on every route
DOMAINS/         one card per domain, ≤80 lines, loaded one per task
assets/          tokens, sections, motion, gates and data, each with a licence notice and a lockfile
standards/       the opinion: constraints and reasoning, per domain
.agents/skills/  engines and guardrails, one folder each
tokens/          the default scale to propose when a project has none
rulesets/        the thresholds the measurement enforces
scripts/         measurement, comparison and validation
samples/         two pages that pass the pack's own checks
fixtures/        test pages with a recorded before-state
schemas/         vendored DTCG 2025.10 schema, with its licence notice
CONTRIBUTING.md  how to vendor, route and verify a change
CHARTER.md       scope, and what counts as done
THIRD-PARTY.md            what was borrowed, from which commit
THIRD-PARTY-LICENSES.md   the notices those licences require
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

`verify:full` adds the samples' measurements, their performance budgets, a comparison self-test,
a live test of the form sample's status codes, and a self-test asserting the checker still detects
nine known faults on a deliberately broken page.

Nothing in the gate touches the network. `npm run check:drift` is the one command that does: it
asks GitHub how far each borrowed pin is behind its repository's head, and names the local files
that use it. Run it before a release, or weekly.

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

`--route` decides what the small number means. `--route redesign` (the default) reads a small
score as failure — the page was supposed to change. `--route repair` reads a small score as
success — the person asked for the bug fixed, not a new page: under ten percent is "surgical"
and ten to thirty-five is "borderline — check nothing beyond the defect changed", while anything
larger means the repair became a restyle. Pass the one that matches what was asked for;
the wrong route turns a correct result into a false verdict.

## Is it slow?

```sh
node scripts/perf.mjs <url|file> [--width 390]
```

Cold-cache lab measurement: TTFB, FCP, LCP, CLS, transfer weight split by type, JS weight and DOM
size, against the budgets in `rulesets/thresholds.json`. INP is measured via an interaction script using the Event Timing API, with its budget in rulesets/thresholds.json.

On the original landing fixture it reports 17.4MB of images and 332KB of JavaScript — a real
finding that no design review would have surfaced.

## Provenance

Eleven skills are borrowed, each pinned to a commit in `THIRD-PARTY.md` and kept verbatim apart from
frontmatter metadata and, in two cases, a labelled overlay. Ten are MIT with the notice shipped
alongside each skill; `karpathy-guidelines` is MIT by upstream's README and plugin-manifest
declarations, which name its author (`forrestchang`) — no upstream `LICENSE` file exists, and
`THIRD-PARTY-LICENSES.md` records the declaration as the grant's source.

Two stronger engines — Impeccable and `design-taste-frontend` — are recommended but not vendored;
the reasons are in `standards/inspiration.md`, not in the provenance table, because they are
alternatives rather than assets this repo ships.

## Status

Version 1.2.0 plus the v2 foundation on `v2-build`. Fifteen routes over seven domain cards,
fifteen skills, 42 assets, five instruments (measure, compare, perf, triage, design-score), two passing samples and a CI gate. The gate also
enforces the asset contract, the per-route context budget, the design manifest and the
anti-fabrication checks. Known gaps: the provenance check accepts a URL it cannot fetch; and weak-model behaviour is measured but not yet
scored against a rubric.
