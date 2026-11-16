# Agent Web Pack

A source of truth for building websites well, for AI coding agents. It gives an agent the
standard, the procedure and the measurement for the jobs people actually ask for, so it
doesn't have to improvise them.

It advises. It has no hooks and cannot block an edit. Its value is that its material is
checked, pinned and short.

## What it covers

Six routes, in the user's words rather than ours:

| Someone says | The agent loads |
|---|---|
| "make it pop", "it looks generic" | `visual-polish` + the content and visual standards |
| "it looks bad on my phone", "it scrolls sideways" | `fix-mobile-layout` + the responsive standard |
| "my contact form doesn't work", "add a contact form" | `wire-a-form` + the form standard |
| "help me rank on Google", "the link preview looks bad" | `get-found-on-google` + the SEO standard |
| "pick a font", "the type looks cramped" | `wensity-typography` (borrowed) |
| "write the copy", "it sounds like an AI wrote it" | `wensity-ui-copy` (borrowed) |

Anything else — authentication, payments, CMS wiring, deployment, databases — the agent is
told to say it isn't covered and fall back to the project's own conventions.

## Install

```sh
./install.sh /path/to/your/project     # or ./install.sh .
```

It links `AGENTS.md`, `CLAUDE.md`, `.claude/skills`, `.agents/skills` and writes a Cursor rule.
Real files are never overwritten. Nothing is copied, so there is no second copy to drift.

Works with opencode, Claude Code, Cline, Roo Code, Goose, Aider and DeepSeek Harness. Aider
needs one line in `.aider.conf.yml`: `read: AGENTS.md`.

## Layout

```
AGENTS.md        the map: what people say → what to load, plus the rules that always apply
index.json       the same map, machine-readable, for search rather than reading
standards/       the opinion: constraints and reasoning, per domain
.agents/skills/  the procedure: what to do, in what order, with a worked example
tokens/          the default scale to propose when a project has none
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
specification, the index against the files it points at, and — the part that matters — that
the measurement script still detects eight known faults on a deliberately broken fixture. A
checker that reports nothing is indistinguishable from a clean page.

## Measuring a page

```sh
node scripts/measure.mjs <url|file>            # 1440 and 390
node scripts/measure.mjs <url|file> --width 320
```

Reports distinct type sizes and the steps between them, line length in characters, section
spacing tiers, every failing contrast pair with its ratio, how many saturated colours are
acting as accents, heading order, horizontal overflow, targets under 44px, unlabelled fields,
missing alt text, and placeholder content. Exits non-zero when a threshold breaks.

## Provenance

Borrowed material is pinned and attributed in `THIRD-PARTY.md`. Nothing borrowed is reworded
and republished as ours.

## Status

Four of the six routes are written here; two are borrowed (MIT). The measurement covers what
the standards assert. Not covered on purpose: auth, payments, CMS, deployment, databases,
whole-site performance budgets.
