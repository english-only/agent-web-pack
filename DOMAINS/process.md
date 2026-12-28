---
name: process
summary: How the work is done — evidence before claims, scope discipline, and the checks that gate "done".
assets: []
budgetBytes: 0
routes:
  - site-audit
  - writing-code
---

# Process

## When to use

Any non-trivial change — a feature, a bug fix, a refactor — and every moment
where the agent is about to claim work is complete or fixed.

## What to load

- `karpathy-guidelines` before any non-trivial change: assumptions, scope,
  surgical edits, done criteria.
- `standards/verification.md` for the evidence rule; `test-driven-development`
  and `systematic-debugging` for the work itself;
  `verification-before-completion` before the claim.

## What to check

- Run the check, read the output, then say what happened: command, exit code,
  relevant output — "should pass" is not a result.
- Which checks belong to which claim: measure for visual/a11y, compare for
  redesigns, perf for speed, `npm run verify` for the pack.
- A failure at the point of claiming completion is a stop; remaining failures
  are reported with the exact command that produced them.
- Typecheck → unit → build → affected e2e, re-run after the last edit.
- Requirements, acceptance criteria, and what you did not verify, named.

## Failure modes

- "I edited the file is not verification": claiming a fix without rerunning
  the failing check.
- Weakening a threshold, skipping a fixture or editing a test to get green.
- Silence about an unrun check, which reads as "not run".
- The agent scoping out its own fault; only the person records that decision.
- Committing, pushing or deploying without being asked.
