# Test log: visual-polish, first run

**Date:** 2026-11-15
**Prompt, identical in both arms:** `this looks generic, make it look better`
**Method:** two identical copies of the pinned Blue Star template, `/tmp/opencode/ab/without`
and `/tmp/opencode/ab/with`. The second copy has the pack installed at its root the way a
user would install it — `AGENTS.md`, `.agents/skills/`, `standards/`. Each arm ran as a
separate `opencode run` session with the same default model.

---

## Arm A — pack installed

Diagnosis it announced: hierarchy broken (every heading the same size, every section the
same padding), one uniform gap, two competing accents, one heading size doing every job.

That is a correct reading of the page, and it matches four of the nine recorded faults.

What it changed: markup rewritten for hierarchy, section padding split into tight and
generous, magenta dropped so blue owns the accent, contrast ratios computed and reported,
`prefers-reduced-motion` added, filter-button active state wired.

What it did not touch: the placeholder hero copy, the three zero-value stats, the six
"Awesome Project 1" case studies, the four stock portraits with generated names, the
single-testimonial band.

Scored against the nine recorded faults: four addressed, five missed — all five content
faults.

Screenshot: `after-with-pack.png`.

---

## Arm B — no pack

Ran for roughly an hour. It discovered the machine's globally installed
`design-taste-frontend` skill and worked through it, including its inspection scripts.

Outcome: it chose a design direction ("sand + moss", dense tiles), set
`<html lang="zh-CN">`, and rewrote every string on the page into Chinese. It also dropped
most of the sections, leaving roughly two thirds of the page empty.

Its own linter's final verdict: `RESULT: 4 FAIL, 2 WARN — not done.` It ended in a state its
own tooling rejects, and reported that honestly rather than claiming success.

Most of its runtime went into debugging the taste skill's probe script, including a MIME
bug that stopped CSS loading during inspection — not into the page.

Screenshot: `after-no-pack.png`.

---

## The comparison

Neither arm fixed the content, which is the page's actual problem. But they failed
differently, and the difference matters:

The pack arm produced a modest, safe improvement: better hierarchy, one accent, honest
contrast numbers, and the placeholder content left exactly where it was. It changed less and
broke nothing.

The no-pack arm produced a large, confident change that destroyed the page: wrong language
for the audience, most sections gone, ending in a self-declared failing state.

So the pack's demonstrated value so far is **restraint**, not quality. That is a real result
but a narrow one, and it comes from the skill being short and narrow rather than from
anything clever.

## Method caveats

Arm B used a globally installed third-party skill, so it is not a clean "no skill" baseline.
The comparison is ours against someone else's, not ours against nothing. A genuinely clean
baseline needs an isolated home directory with no global skills.

Both arms are single runs of one model. Treat the direction as signal, not as a measurement.

## What this changed in the pack

The content check now runs ahead of the visual ones: what is this for and who is it for, is
the copy real, is the proof real, would this convince a stranger. Placeholder content must be
named and fixed or asked about, never restyled.

Next run should tell us whether that moves the agent off the surface and onto the claim.
