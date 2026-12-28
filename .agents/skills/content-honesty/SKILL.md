---
name: content-honesty
description: Use when about to claim a page, feature or check is done — and when a report contains testimonials, statistics, team members, a "verified" claim or an "out of scope" call. The pack's five anti-fabrication rules, plus the two mechanical checks that enforce them.
license: MIT
metadata:
  pack: agent-web-pack
  upstream: pack
  version: "1.0.0"
---

# Content honesty

The recorded failures: a model named the placeholder content, then shipped it; claimed
"verified" with 15–22 checks red; called a fault "out of scope". Knowledge was not the gap —
permission was.

## The five rules

1. **No proof, no shipping.** Every claim, number, name or portrait on a public page traces to
   an owner-supplied source or is removed. An untraceable claim is not a draft; it is a lie
   with design on it.
2. **Numbers need a producer.** A statistic must resolve to a committed source file. A counter
   whose target is hardcoded in markup is fabricated by definition — this catches the
   fixture's 20/45/500 deception that a "no fake numbers" sentence misses.
3. **"Verified" means the failing check ran and is now green.** Name the command, its exit
   status and its output. Confidence is none of the three.
4. **Unverified is a third status.** Not passed, not failed. It appears in the report and
   cannot be rounded to either.
5. **"Out of scope" requires an owner decision.** The agent may not scope out its own fault; it
   lists it as an open blocker. Only a recorded decision by the person closes it.

## The two checks

Rules 2 and 5 are checkers, not prose — prose has no enforcement power.

- `scripts/check-provenance.mjs <files-or-dirs> [--json]` — flags counters
  (`data-target-value`, `data-count`, `data-counter`) and statistic text with no
  `data-provenance` on the element or an ancestor. Exit 1 lists every unprovenanced claim.
- `scripts/check-scope-dodges.mjs [<files-or-dirs>] [--json]` — flags any report line saying
  "out of scope", "left untouched" or "pre-existing" unless the same or next line records
  `owner decision:` or `declined by:`. Exit 1 lists file:line.

## Rationalizations

| Excuse | Reality |
|---|---|
| "It's obviously a placeholder." | Visitors cannot know. Named then shipped is the recorded failure. |
| "The counter animates, so it's a demo." | An animated number is still a claim the owner never made. |
| "I reviewed it carefully — verified." | "I edited the file" is not verification. Command, exit status, output. |
| "That fault isn't mine; noted and moving on." | You may not scope out your own fault. Open blocker; the owner closes it. |

## Red flags

- "John Doe", a stock team card, or a rating nobody gave.
- A number with no source file you can name.
- "Verified" without a command name, an exit code and its output.
- A scope dodge with no human decision beside it.
- Softening a status instead of leaving a third one.

**Any of these means the page is not done: fix it, provenance it, or report the truth.**

## When to stop

Stop when every claim has a producer and every fault has a status: PASSED (command, exit code,
output), FAILED (blocker) or UNVERIFIED (named, never rounded). The verdict is NOT READY,
READY WITH CAVEATS or NO BLOCKERS FOUND — never a bare "ready". If you cannot say which, you
have not finished.

## Sources

The five rules above are authored here; the rest of the vocabulary is borrowed, pinned in
`THIRD-PARTY.md`:

- ReadyVibe **content-trust** (Apache-2.0, vendored at `.agents/skills/content-trust/`) —
  the fabrication vocabulary: placeholder tells, unverifiable metrics and testimonials, and
  the discipline of naming a page's one primary claim real or fake.
- ReadyVibe **launch-verification** (Apache-2.0, vendored at
  `.agents/skills/launch-verification/`) — "I edited the file" is not verification, the
  verified/unverified split, and scoping a verdict to the evidence that exposed the fault.
- **research-agent-pitfalls** (MIT, linked not vendored — see `THIRD-PARTY.md`) — R01 every
  number is generated, R02 a legitimate exit always exists, R05 verify by re-execution.
