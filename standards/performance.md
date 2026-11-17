# Performance standards

Constraints and reasoning only. Budgets live in `rulesets/thresholds.json`.

- **Standard** — an external requirement or a documented platform metric.
- **Policy** — our rule.
- **Heuristic** — a good default with exceptions.

---

## The one rule that matters

**Policy.** Measure before optimising, and measure the thing the person complained about. "It's
slow" on a phone and "it's slow" for a returning desktop visitor are different problems, and most
of the time the answer is images.

## Lab and field are different claims

**Standard.** Core Web Vitals are field metrics, assessed at the 75th percentile of real visits:
LCP 2.5 seconds or less, INP 200 milliseconds or less, CLS 0.1 or less.

**Policy.** `scripts/perf.mjs` measures a cold lab load. A lab pass is necessary and not
sufficient; say "the lab load meets the budget", never "the site passes Core Web Vitals".

**Policy.** INP is not measurable without real interaction. Report it as unmeasured rather than
estimating it from load timing.

## What to fix first

**Heuristic.** Images, almost always. The landing fixture ships 17.4MB of images, which is roughly
twelve times its total budget and invisible in a design review. Dimensions, compression, modern
formats and lazy loading below the fold fix more real pages than any code change.

**Heuristic.** Then fonts: subset, drop unused weights, and preload the one that paints first.

**Heuristic.** Then JavaScript weight and long tasks. A page that transfers quickly and blocks the
main thread for a second still feels slow.

## Budgets

**Policy.** A page's total transfer stays under 1500KB, its JavaScript under 300KB, and LCP under
2.5 seconds on a cold lab load at the width the person cares about.

**Policy.** Budgets are per project, not universal. Recalibrate against the product's actual
audience and device mix, and record the numbers where the project can find them.

## What not to do

Don't lazy-load the hero, which delays the thing that measures LCP. Don't preload everything.
Don't fix layout shift by reserving space for content that never arrives. Don't optimise a page
whose real problem is that it loads a 6MB photograph.
