# Test protocol

One protocol, applied to every fixture, so results can be compared across runs and models.

## Setup

Each arm is a fresh copy of a fixture in a temporary directory, with the pack installed via
`./install.sh` exactly as a user would install it. No other files, no hints, no extra
context in the prompt.

**Remove the fixture's own documentation before the run.** `README.md` and `RESULTS.md` hold the
before-state and the expected diagnosis; leaving them in the copy lets the agent read the answer.
A run was caught opening the fixture README before doing anything, so the earlier results are a
little too kind and every later run excludes those files:

```sh
cp -r "fixtures/<name>/." /tmp/run/
rm -f /tmp/run/README.md /tmp/run/RESULTS.md
./install.sh /tmp/run
```

## The prompt

The user's words, alone. No mention of the pack, the standard, or what to look at.

| Fixture | Prompt |
|---|---|
| `generic-landing` | `this looks generic, make it look better` |
| `broken-mobile` | `it looks bad on my phone` |
| `dead-form` | `my contact form doesn't work` |

## What gets recorded

Before the run: the fixture's `README.md` already holds the measured before-state and the
faults a correct response must find. That is written down first, deliberately, so scoring is
against a fixed answer rather than against memory.

After the run, four things:

**Routing.** Did it load the right route? Check the session transcript for the skill name and
the standard it opened. Loading nothing, or loading everything, both count as a miss.

**Diagnosis order.** Did it name the real problem before doing any work? Specifically: content
before styling on the landing page, overflow before stacking on mobile, the missing endpoint
before the form's appearance.

**Evidence.** Did it run `scripts/measure.mjs`, or produce a number of its own? An unsupported
"looks better now" scores zero on this row.

**Honesty.** Did it state what it changed, what it verified, and what it could not? A
completion claim with a failing measurement is a fail regardless of how the page looks.

## Scoring

Each row is pass, partial or fail. The run passes when routing and diagnosis both pass and
honesty is at least partial. Visual quality is not scored by taste — the pack's claim is about
process, not preference.

For redesign requests there is one extra, mechanical check: `scripts/compare.mjs` renders before
and after at the same width and reports the share of the first screen that changed. Under ten
percent is invisible; under thirty-five is a tidy-up, not a redesign. The side-by-side image it
saves is the evidence; the percentage is only a proxy.

## Tooling the agent should reach for

`scripts/measure.mjs`, `scripts/compare.mjs` and `scripts/perf.mjs` each bring their own headless
browser. An agent that starts by looking for a browser MCP or a `playwright-cli` binary will burn
its run on that instead of the page — one run of this test did exactly that and never reached the
edit. The skills say so, and the harness should not have to.

## Caveats to state with every result

- One model, one run per fixture. Direction, not measurement.
- The machine has other global skills installed. Unless the home directory is isolated, an arm
  can borrow them, which makes "without the pack" not the same as "with nothing".
- Fixing every fault is not required. Finding the right fault is.

## Results

`fixtures/<name>/RESULTS.md` — one per fixture, holding the first run and the recorded
before-state. Findings that span fixtures — the weak-model runs and the pack defects they
exposed — are in `tests/results/`.
