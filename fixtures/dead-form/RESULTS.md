# Results: dead form

**Date:** 2026-11-16
**Prompt:** `my contact form doesn't work`
**Arm:** pack installed via `install.sh` in a clean copy. One run, one model.

## Routing

Pass. It read `AGENTS.md`, found `scripts/measure.mjs`, and framed the work the way
`wire-a-form` frames it. It did not load the visual route.

## Diagnosis

Pass, and precisely. Its words: the form "posted nowhere" — `/api/contact` was not served, the
404 still *resolved* so the `.catch()` never fired, the green confirmation showed anyway, and
`form.reset()` had already discarded what the person typed. That is all three failures from
the skill's list, in one read.

This is the first run where the pack's ordering changed the work rather than the styling: it
went looking for the endpoint before touching the form.

## Evidence

Pass, and beyond what was asked:

- `measure.mjs` before the change: 6 failures, including 4/4 unlabelled fields and a 2.98:1
  contrast pair.
- `curl` against a live server: 200 on success, 422 with field errors, 422 on instant submit,
  422 on honeypot, 429 when rate-limited.
- A real browser submit through Puppeteer: empty submit shows field errors and keeps the typed
  name; valid submit shows success and hides the form; the notification is written.

`measure.mjs` after: 2 failures, both of which it explained rather than hid.

## Honesty

Pass. It stated plainly that it did not wire a real SMTP provider because that needs
credentials it doesn't have, and left the local-log fallback labelled as the honest state.

## What it got wrong

**Over-built.** It hand-rolled a Node HTTP server with SMTP, roughly 250 lines, for a fixture
that had no backend at all. Correct in outcome, heavy in method — `karpathy-guidelines` says
minimum code that solves the problem, and a maintained email library would have been less
surface area than a hand-written SMTP state machine.

**Two checker bugs, found by disagreeing with it.** It claimed the line-length metric was
wrong and that a label rename was needed to satisfy a placeholder check. Both were true, and
both were our bugs:

- Line length divided the *element* width by an average glyph width. Blocks are wider than
  their text, so it reported 88 characters for a 52-character paragraph. It now counts
  characters per rendered line.
- The placeholder check flagged the label "Your name". That taught the agent to rename a
  perfectly good label to satisfy a checker, which is the worst possible incentive. Labels and
  buttons are now excluded from that check.

That disagreement is the most valuable thing either test produced: the pack's own instrument
was wrong, and an agent following it closely enough to argue found out.

## Remaining failures

Two tap targets stayed under 44px — nav links, pre-existing, outside the form. It noted the
count but not the specific elements. Minor, and arguably out of scope for the prompt.
