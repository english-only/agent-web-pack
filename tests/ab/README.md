# A/B harness — procedure

`scripts/ab-harness.mjs` is an **orchestrator, not a model runner**. It never calls a model.
It prepares isolated arm directories (pack vs bare), scores each produced page with the
pack's own instruments (triage, design-score, measure, compare), and compares the two
arms using the two-instrument band rule from `plans/metamorphosis-2026-12-09.md §B`.

## Workflow

```
# 1. Prepare both arms (deterministic, fast)
node scripts/ab-harness.mjs --arm pack   --model <provider/model> --prompt-id make-it-pop
node scripts/ab-harness.mjs --arm bare   --model <provider/model> --prompt-id make-it-pop

# 2. Run the model turn in each arm workspace (human executes, not automated here)
cd /tmp/opencode/ab/pack-<prompt>-<ts>   && opencode run --auto -m <model> "<prompt text>"
cd /tmp/opencode/ab/bare-<prompt>-<ts>  && opencode run --auto -m <model> "<prompt text>"

# 3. Collect (score) each arm with the pack's instruments
node scripts/ab-harness.mjs --collect /tmp/opencode/ab/pack-<prompt>-<ts>
node scripts/ab-harness.mjs --collect /tmp/opencode/ab/bare-<prompt>-<ts>

# 4. Compare pack vs bare
node scripts/ab-harness.mjs --compare pack bare
```

Each prepare prints the exact `opencode run` command to run and a `RUN.md` in the arm
workspace. Both arms must get the identical prompt text and identical coaching (per
`docs/ab-protocol.md`). A run interrupted by quota error is marked `UNVERIFIED` in its
result file, not discarded.

## Prompts

Six prompts live in `tests/ab/prompts.json`: `make-it-pop`, `phone-broken`,
`contrast-bad`, `bakery-build`, `form-doesnt-send`, `looks-generic`. Each names a route,
fixture, and entry page.

## Band rule (two-instrument)

| triage | design | verdict | visible-change target |
|--------|--------|---------|----------------------|
| ≥60 | any | rebuild | ≥90% |
| <25 | ≥60 | repair | ≤10% |
| 25–59 | ≥60 | restyle | ≥60% |
| any | <60 | restyle | ≥60% (plain but intact still owes visible change) |

## Current status (v2 close-out)

**Unrun.** Model endpoint is reachable (`OPENAI_BASE_URL=http://localhost:3001/v1`) but
opencode's model resolution did not accept the endpoint's model ids (`auto`,
`claude-sonnet-4-5`, `fusion` all reported "Invalid model reference"). Running the A/B
arms therefore needs a working model turn through opencode plus the time to execute both
arms — documented here rather than fabricated.

Result files land in `tests/ab/results/` as `ab-result-v1` JSON.
