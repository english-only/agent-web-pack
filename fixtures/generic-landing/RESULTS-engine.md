# Results: redesign with the borrowed engine

**Date:** 2026-11-17
**Prompt:** `this looks generic, make it look better`
**Arm:** pack 1.2.0, engine route — `taste-engine`, then `visual-polish`, then `standards/inspiration.md`.

**Two runs, neither finished.** Both were stopped for reasons outside the pack: a provider returning
HTTP 524 repeatedly, and one run burning its time on a missing `playwright-cli` shim. What they did
before stopping is recorded here, because it answers the question the earlier runs could not.

## Routing

Both runs loaded `taste-engine` first, then `visual-polish` as the guardrail, exactly as the map
says. One also loaded `wensity-ui-copy` and `seo` on its own initiative, which is the routing
behaving like a map rather than a script.

## The style question

Both hit the engine's preflight — it asks one style question before building. Neither could ask it
in a non-interactive run, and both took the documented escape hatch: they named a provisional
direction and said it could be overridden. **Swiss / editorial**, both times, chosen for the same
reason: the most reversible professional direction for an agency template, and it keeps the brand's
blue as the only accent.

That is the rule working. It is also a guess, and the pack cannot make a guess correct.

## What changed, and what the guardrail caught

Run one produced a different page: new hero copy, a left-aligned editorial headline, an index column
of services, hairline rules, numbered sections, no shadows or rounded cards, one accent, stock
imagery dropped. `scripts/compare.mjs` scored it **47% of the first screen changed** — "a restyle" by
the tool's bands, and visibly a different page in the side-by-side
(`compare-engine-partial.png`). The 1.0.0 run, which only tidied the same template, scored 28%.

The measurement then refused to call it done: twelve type sizes with steps around 1.07, five contrast
failures at 4.31:1, no canonical, no Open Graph, body copy at 14px on mobile, five targets under
44px. A bold direction is not a pass.

Run two got as far as the audit and the plan, and its plan is the most interesting artefact:

> The page currently presents fake metrics, testimonials, projects, and team members as proof. I'm
> treating this as a redesign of the actual product — a free Tailwind landing-page template — so the
> new page will showcase its real features and demo content without fabricated claims.

It also stated it would keep the existing tokens rather than inventing a palette, and backed up the
original to a temp directory so it could compare afterwards. Then it stalled trying to launch a
browser through a tool that was not installed on the machine.

## What this shows

The engine answers the question the guardrail could not: a page that looks different rather than
tidier. The guardrail does its job on top of it, including the part that matters most for this
product — refusing to present invented proof as real, and re-framing the page around what it
actually is.

What it does not show is a finished result. Neither run reached a clean measurement, so the pack's
real behaviour under a complete redesign is still unproven. That is the next test, and it needs a
stable provider and a working browser, not another edit to the pack.

## Evidence

- `compare-engine-partial.png` — before and after at 1440, 47% changed.
- `compare-v1.png` — the 1.0.0 run for comparison, 28% changed.
- The second run's transcript, summarised above, is the source for the quotation.
