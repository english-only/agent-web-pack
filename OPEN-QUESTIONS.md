# Open questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

1. **How is "compare against best-in-class references" operationalised?** Still self-grading as
   written. Needs: who evaluates, the reference set per capability, gap severity, and the
   threshold that blocks.

2. **Install-time mode.** Is the lean / guided split approved, and which ships by default? See
   proposed rows P1 and P2 in the ledger.

3. **Weak-model validation.** Partial evidence, 2026-11-18 (free OpenCode models, recorded in
   `tests/results/`). The repair route held: `flint-40b-free` loaded `fix-mobile-layout` and the
   responsive standard, fixed overflow, tap targets and mobile body size, and changed 1% of the
   screen (correct for a repair) — but left pre-existing type-scale failures the instruments still
   flag. The redesign route routed correctly but did not finish honestly: `glm-5.3-flash-free`
   loaded the engine, named the placeholder-content problem and declared a provisional style, then
   restyled to 37% while keeping fake proof ("John Doe" repeated) and hit 22 broken thresholds
   before a quota cut; it never deleted or relabelled the invented material. A `flint-40b-free`
   redesign run is still in progress. The open part is no longer "did it load the map?" but "does a
   weak model carry the map's content-honesty and finish-to-green requirements without a stronger
   model watching?"

4. **The style question in a non-interactive run.** The engine asks which direction to take; the
   pack authorises a provisional choice. That is a guess. The completed strong-model run passed
   every measurable check, but an earlier direction produced twelve type sizes the guardrail had
   to reject. Whether the right answer is "guess and declare" or "refuse and ask" is still open.

5. **INP is unmeasured.** LCP, CLS and TTFB are measured by `scripts/perf.mjs`; INP needs real
   interaction. Either add an interaction script or keep saying it is unmeasured.

6. **Our three remaining skills.** `visual-polish`, `fix-mobile-layout` and `wire-a-form` are
   authorless in the sense that no permissive upstream states those policies. If one appears —
   especially for mobile repair — they should be replaced the way `seo` and `accessibility` were.

7. **Real-world fixtures.** The landing fixture is borrowed and real; the mobile and form fixtures
   are written here. Worth adding one real page per route when a good one turns up.

8. **Design-reference MCP.** INSPO and its alternatives are researched and mentioned in
   `standards/inspiration.md`, but no route installs or recommends one by default. Optional may be
   the right permanent answer.
