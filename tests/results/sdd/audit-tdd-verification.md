# Audit: TDD + verification-before-completion (2026-11-19, read-only)

## Headline: the gate catches detector regressions, not weakened verdict/exit semantics

- self-test asserts 12 fault labels across 3 fixtures via measure --json findings. But NO test asserts measure.mjs exits non-zero when findings exist; a measure.mjs hacked to always exit 0 (still printing findings) passes selftest, check:samples, check:perf — the whole gate. perf.mjs exit code asserted by nothing. **HIGH**
- check:compare greps '0% of' — a compare.mjs hardcoded to print that without rendering would pass. The 'renders at all' half only covered for the identical pair. **MEDIUM** (repair reading covered by harden plan T3)

## Uncovered behaviours

- HIGH — no negative-path test for ANY check:* script: check-links (broken-link exit 1), check-index (all failure branches), check-skills (missing licence, unrecorded vendored, missing venv), check-tokens (invalid JSON/schema failure), check-upstream (--strict, inheritance, KNOWN_REPOS, rate limit). A gutted checker printing ✓ unconditionally passes verify silently. CONTRIBUTING.md:66 policy ("add a fault it should catch") is unenforced for the gate's own checkers. **HIGH**
- HIGH — measure detectors with no fault-detection assertion: type scale, type steps, line length, hierarchy ratio, mobile body size, accent discipline, image alt, image dimensions, all six --seo verdicts (only positive passes on samples). perf budget breach (LCP/CLS/TTFB/transfer/JS) has zero negative coverage. **HIGH**
- MEDIUM — rulesets/thresholds.json validated by nothing: check-tokens validates tokens/, not rulesets/. perf.mjs line 19 defaults to {} — a missing performance block becomes "all budgets pass". Typo'd key weakens the gate invisibly.
- MEDIUM — usage/arg errors (exit 2) untested in measure/compare/perf: unknown flags, missing file, bad --route value.
- MEDIUM — fetch.sh exits 0 "already present" without verifying the checkout matches the pin d87c4b9; a stale/tampered .work/blue-star passes CI on reused runners.
- MEDIUM — build step not reproducible from CI: template README says npm run build; verify.yml runs only npm install; self-test measures the raw template — if raw differs from built output, recorded before-states diverge from CI-measured states.
- LOW — measure's "hidden overflow" verdict structurally near-unreachable (fires only when plain overflow also fired). LOW — no 320px-specific fault assertion.

## Claims vs gate: accurate, two minor

- RELEASE.md:9 gate line omits check:form (described later; the line understates CI).
- RELEASE.md:55 "counts are checked" overstates check-index (it checks mentions, not route-table counts).

## Clean

- CI gate = RELEASE gate incl. check:form; verify:full runs in CI.
- Fixture pin consistent across fetch.sh/THIRD-PARTY.md:20; dead upstream fails CI.
- Committed evidence images referenced by fixtures/README.md all exist.
- check:form asserts 200/422+field errors/honeypot/429.
- Documented INP gap consistent everywhere.
- tests/results /tmp images not committed — covered by harden plan T1.
