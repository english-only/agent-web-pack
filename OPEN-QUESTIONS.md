# Open questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

---

## Answered (moved to DECISIONS.md)

| # | Question | Decision | DECISIONS row |
|---|----------|----------|---------------|
| 1 | How is "compare against best-in-class references" operationalised? | Pack's own measured output is the baseline; owner weighs references, low-hassle | 87 |
| 2 | Install-time mode (lean vs guided) — approved, which default? | Owner chooses at install; both explained briefly | 88 |
| 3 | Weak-model validation — can a weak model enforce content-honesty and finish-to-green? | Clear examples + rulesets; weak model judges, strong + weak update dynamically | 89 |
| 4 | Style question in non-interactive run — guess or refuse? | Guess and declare (provisional), state assumptions up front and at end | 100 |
| 5 | INP is unmeasured — add interaction script or keep saying unmeasured? | Add an interaction script to `scripts/perf.mjs` | 90 |
| 6 | Replace `visual-polish`, `fix-mobile-layout`, `wire-a-form` with upstream? | Yes, replace when a permissive upstream appears | 91 |
| 7 | Real-world fixtures — add one real page per route? | Yes, when a good one turns up | 92 |
| 8 | Fixture node_modules divergence — drop CI install or run locally too? | Drop CI install; correct fixture README | 93 |
| 9 | Design-reference MCP — optional-permanent or install by default? | Optional-permanent; none installed by default | 94 |
| 9b | Pre-existing-failure scoping — instrument-level diff label? | Yes, label each failing threshold pre-existing / introduced | 95 |
| 10 | Interrupted-run marker — write INCOMPLETE marker? | Yes, write a marker when a run ends without a measured done-claim | 96 |
| 11 | Over-built SMTP note — scored row or observed note? | Score over-building as a scored row | 97 |
| 11b | Progressive disclosure for context budget — implement now? | Yes; summary first, fetch body on demand | 98 |
| 12 | Fabrication detectors beyond instrument's reach — which first? | Decided by agent considering multiple factors (spelled-out numbers, split text, CSS content, JSON-LD aggregateRating) | 101 |
| 13 | Scope checker vocabulary — machine-readable ledger format? | Yes; decision markers reference a ledger path + row | 99 |

---

## Still open

None. All 15 open questions from the original list have been answered and moved to `DECISIONS.md` (rows 87–101).

If new open questions arise, add them here in priority order.
