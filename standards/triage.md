# Triage

How far gone is this page, before anyone decides what to do about it. Run
`node scripts/triage.mjs <url|file>` and read the score; the full procedure is below.

## Why triage exists

**Policy.** The owner's rule is a judgement about the *site*, not the sentence: most sites
should come out ≥90% restyled; a basic vibecoded site should be a 100% makeover; and some
sites need only a small fix. "Redesign" and "repair" as fixed behaviours chosen by the user's
words get that wrong in both directions — a 39-broken-threshold placeholder page deserves a
rebuild whatever the user said, and a page with good bones and one bad section deserves a fix.

**Policy.** The score is a starting judgement, not a verdict. It measures what the instruments
can see; it cannot see the brand, the content's quality, or what the owner actually needs.
Read the reasons, not just the number.

## The score

A deterministic sum over `measure.mjs --json` and `perf.mjs --json` output:

| Signal | Weight | Score | Source |
|---|---|---|---|
| broken `measure` findings per width | high | +2 each, cap 32 | `measure --json` (SEO findings excluded — the row below scores them) |
| placeholder tells | high | +12 when any | `measure --json` |
| contrast failures | high | +8 when any | `measure --json` |
| no `h1` / skipped levels | medium | +5 no h1, +3 skips | measure |
| type sizes > 5 or steps < 1.15 | medium | +4 each | measure |
| tap targets < 44px (mobile) | medium | +6 when any | measure |
| reduced-motion violations | medium | +4 when any | measure |
| missing meta/canonical/OG | low | +1 each, cap 6 | `measure --seo` |
| page weight > 1.5 MB | low | +5 | `perf` |

Verdicts and the target band each one commits to:

- **rebuild** — ≥60 points. Target **≥90% visible change; 100% when the page is
  placeholder-driven**.
- **restyle** — 25–59 points. Target **≥60% visible change**.
- **repair** — under 25 points. Target **<10%: fix only what the score names**.

## Overriding the score

**Policy.** The agent may move the verdict one band up or one band down — never two — and must
state the reason and record it with the work. The reason has to name evidence a person can
check: a screenshot, a file, a measured number, a sentence the owner said. "It felt like a
rebuild" is not a reason; "every section is a `lorem ipsum` card and the accent count is 4" is.

**Policy.** Never override to *lower* the target band. The override moves the work's scope to
match reality; it does not shrink the owner's brief.

## What each verdict commits to — and forbids

- **repair** commits to named, surgical fixes. It **may not restyle**: no palette, type or
  layout decisions beyond the section the score named.
- **restyle** commits to a visual pass over the whole page — new type, palette, spacing,
  section treatment — keeping the existing structure and content. It **may not** delete or
  invent content.
- **rebuild** commits to regenerating the page from the brief: new structure, new content, new
  assets. It **may not preserve a placeholder section**: "John Doe", lorem ipsum, repeated
  filler and example.com links go, and every shipped asset has a verified upstream.
  Placeholder-driven pages target 100% visible change, not 90.

## What happens after

1. **The ten questions** (`standards/discovery.md`) — always at least ten, in two batches of
   five, before any change. Repair still asks; its questions are scope and constraints, not art
   direction.
2. **The design manifest** — type, palette, spacing, motion, imagery, decided once from the
   answers.
3. **The work**, gated by `measure` and the review rules.

## The band needs both instruments

Triage measures **damage** (broken findings, placeholders, contrast, headings, taps, motion, SEO,
weight). It cannot see **plainness**: a page can pass every check and still be the generic
purple-gradient site. `scripts/design-score.mjs` measures plainness (typography craft, spacing
rhythm, colour discipline, hierarchy, motion, states, honesty, weight) on 0–100.

**The verdict comes from both.** Triage runs design-score itself:

| triage | design-score | verdict |
|---|---|---|
| ≥60 | any | rebuild |
| any | <60 | restyle (a plain but intact page still needs the visible change) |
| <25 | ≥85 | repair |
| <25 | 60–84 | restyle, and the reasons say the page is intact but generic |
| <25 | <35 | rebuild — the owner's 100% makeover case |

`--json` carries `design` with the score; the report prints both lines. A mover of the band names
evidence for the design score too.

## When not to triage

A brand-new page with no file yet has nothing to score. Triage is for pages that exist; for
greenfield work, go straight to the brief, the ten questions and the design manifest. A URL
that failed to load or a file that does not exist is a usage error (exit 2), not a verdict.
