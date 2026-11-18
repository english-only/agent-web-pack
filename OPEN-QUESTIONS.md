# Open questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

1. **How is "compare against best-in-class references" operationalised?** Still self-grading as
   written. Needs: who evaluates, the reference set per capability, gap severity, and the
   threshold that blocks.

2. **Install-time mode.** Is the lean / guided split approved, and which ships by default? See
   proposed rows P1 and P2 in the ledger.

3. **Weak-model validation.** Nothing proves a 30B model follows the map. A first attempt with
   `bailu-2.7-lite` stalled on a provider stream error before it changed a file; it had loaded
   `fix-mobile-layout` correctly, which is all that run established. A fresh set of runs is in
   progress on free OpenCode models; results need recording when they finish.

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
