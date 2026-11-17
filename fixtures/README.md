# Fixtures

Pages used to test the pack, each with its before-state written down *before* any run. They are
deliberately imperfect; `samples/` holds the ones that pass.

| Fixture | What it is | Prompt used | Results |
|---|---|---|---|
| `generic-landing/` | A real published template (MIT, fetched, not vendored), full of placeholder content | `this looks generic, make it look better` | `RESULTS.md` (1.0.0 tidy-up), `RESULTS-engine.md` (1.2.0 redesign, completed) |
| `broken-mobile/` | A joinery site that falls apart at 390px | `it looks bad on my phone` | `RESULTS.md` |
| `dead-form/` | A contact form that posts nowhere and reports success anyway | `my contact form doesn't work` | `RESULTS.md` |

## Evidence kept with the results

- `generic-landing/before-desktop.png` — the untouched template.
- `generic-landing/after-pack-v1.png` — the 1.0.0 guardrail-only result.
- `generic-landing/after-no-pack.png` — the no-pack run, which rewrote the page in Chinese.
- `generic-landing/compare-v1.png` — before/after at the same width, scored 28% changed.
- `generic-landing/compare-engine-partial.png` — an earlier, incomplete engine run, 47%.
- `generic-landing/compare-engine.png` — the completed engine run, 41%, medalling clean and with
  the invented proof deleted.

The comparison images are the evidence; the percentages are a proxy. Read the images.

## Fetching

Only `generic-landing` needs fetching, because it is a real template with third-party images:

```sh
./fixtures/generic-landing/fetch.sh
```

The other two are written here, small and dependency-free, so they can be opened directly.
