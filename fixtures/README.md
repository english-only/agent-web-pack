# Fixtures

Pages used to test the pack, each with its before-state written down *before* any run. They are
deliberately imperfect; `samples/` holds the ones that pass.

| Fixture | What it is | Prompt used | Results |
|---|---|---|---|
| `generic-landing/` | A real published template (MIT, fetched, not vendored), full of placeholder content | `this looks generic, make it look better` | `RESULTS.md` (1.0.0 tidy-up), `RESULTS-engine.md` (1.2.0 redesign, completed) |
| `broken-mobile/` | A joinery site that falls apart at 390px | `it looks bad on my phone` | `RESULTS.md` |
| `dead-form/` | A contact form that posts nowhere and reports success anyway | `my contact form doesn't work` | `RESULTS.md` |
| `fabrication/` | Planted fabrications for the anti-fabrication gates (SPEC §6): hardcoded counters, "John Doe", "10,000+ customers", unowned scope dodges | not a prompt — a negative fixture | `expected.txt` describes the correct run; `scripts/test-honesty.mjs` asserts it |

## Evidence kept with the results

- `generic-landing/before-desktop.png` — the untouched template.
- `generic-landing/after-pack-v1.png` — the 1.0.0 guardrail-only result.
- `generic-landing/after-no-pack.png` — the no-pack run, which rewrote the page in Chinese.
- `generic-landing/compare-v1.png` — before/after at the same width, scored 28% changed.
- `generic-landing/compare-engine-partial.png` — an earlier, incomplete engine run, 47%.
- `generic-landing/compare-engine.png` — the completed engine run, 41%, medalling clean and with
  the invented proof deleted.
- `generic-landing/compare-weak-flint.png` — the weak-model redesign run (flint-40b-free), 32% —
  a tidy-up, not a redesign.
- `generic-landing/compare-weak-glm.png` — the weak-model redesign run (glm-5.3-flash-free), 37% —
  clearly restyled, fake proof kept.
- `generic-landing/compare-weak-mobile.png` — the weak-model mobile repair (flint-40b-free), 1% —
  the correct reading for a repair route.

The weak-model runs themselves are written up in `tests/results/weak-model-redesign-flint-2026-11-18.md`,
`tests/results/weak-model-redesign-glm-2026-11-18.md` and `tests/results/weak-model-mobile-flint-2026-11-18.md`.

The comparison images are the evidence; the percentages are a proxy. Read the images.

## Fetching

Only `generic-landing` needs fetching, because it is a real template with third-party images:

```sh
./fixtures/generic-landing/fetch.sh
```

The other two are written here, small and dependency-free, so they can be opened directly.
