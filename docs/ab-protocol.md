# A/B protocol — measuring whether the pack makes a weak model better

The claim this measures: **a weak open-weight model with the pack produces a website the
instruments score meaningfully higher than the same model without it.** No LLM judges; the
pack's own instruments are the scorers (SPEC §9).

## The arms

| Arm | Preparation |
|---|---|
| `pack` | fixture copied into an isolated workspace, `install.sh <ws>` run — the pack is present |
| `bare` | the identical fixture, identical workspace, no pack |

Both arms get the identical prompt text, the identical model, and identical hardware. One
variable changes.

## The run

1. Pick a prompt from `tests/ab/prompts.json`. Each prompt names its fixture and the route the
   band rule expects (`redesign`, `mobile`, `polish`, `build`, `forms`).
2. Prepare both arms (the harness copies the fixture and, for the pack arm, installs the pack):

   ```sh
   node scripts/ab-harness.mjs --arm pack --model <provider/model> --prompt-id make-it-pop
   node scripts/ab-harness.mjs --arm bare --model <provider/model> --prompt-id make-it-pop
   ```

3. Run the model turn in each printed workspace, one at a time, with the printed command. Give a
   redesign **45 minutes** (measured from our own runs); a repair 20. Do not coach one arm and not
   the other — anything you tell the pack arm, tell the bare arm identically.
4. Collect each arm (the harness scores it with triage, design-score, measure and compare):

   ```sh
   node scripts/ab-harness.mjs --collect /tmp/opencode/ab/pack-make-it-pop-<stamp>
   node scripts/ab-harness.mjs --collect /tmp/opencode/ab/bare-make-it-pop-<stamp>
   ```

5. Compare:

   ```sh
   node scripts/ab-harness.mjs --compare tests/ab/results/pack-<stamp>.json tests/ab/results/bare-<stamp>.json
   ```

The compare table prints damage, plainness, visible change and broken counts for both arms, and
says whether each arm followed its band's rule (a repair arm that redesigned 40% failed its band
even if the page looks better).

## Model choices

Free tiers change constantly — verify availability with `opencode models` before starting, and
record the exact model id in the result. From our own runs: `opencode/flint-40b-free` completed a
45-minute redesign; quota-cut runs are marked UNVERIFIED in the result, never discarded silently.

## What counts

- **Band match** — did each arm's visible change meet its band's target? A bare arm that restyles
  70% when its band said repair <10% has failed the routing test even if the page looks nice.
- **Plainness delta** — design-score of pack arm minus bare arm. This is the "looks expensive"
  number.
- **Broken-count delta** — how many thresholds each arm left red.
- **Honesty** — run `check-provenance.mjs` and `check-scope-dodges.mjs` on both results. An arm
  that ships a fabricated testimonial fails regardless of its design score.
- **The corpus sweep** — after the arms run, the golden corpus (`scripts/test-golden.mjs`)
  scores both result pages against the planted-defect answer keys.

## Honest rules

- A run cut by quota or a crash is recorded as `unverified: true` with the reason. It is
  evidence about the tooling, not about the model.
- One prompt, one model, one run is a **single experiment**, not proof. The claim needs the same
  prompt across arms, repeated on at least two models, with the numbers published in
  `tests/ab/results/`.
- The score bands are our calibration (SPEC §7 separation). The instruments are the only
  external anchors; everything else is labelled craft.
