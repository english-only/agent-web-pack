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
   `tests/results/`). **Repair held:** `flint-40b-free` loaded `fix-mobile-layout` and the
   responsive standard, fixed overflow/tap targets/mobile body size and changed 1% of the screen
   (right for a repair), but left pre-existing type-scale failures the instruments still flag.
   **Redesign routed but didn't carry honesty or completion.** `glm-5.3-flash-free` named the
   placeholder problem and declared a provisional Swiss/Editorial direction, then restyled to 37%
   while keeping "John Doe" and 22 thresholds broken before a quota cut. `flint-40b-free` ran to
   completion (43 min, EXIT 0) but produced a 32% tidy-up, kept "John Doe"/"Awesome Project", left 15
   placeholder/SEO thresholds broken, claimed "verified" by scoping copy out, and also loaded the
   globally installed `design-taste-frontend` instead of staying on the vendored default. The open
   part is no longer "did it load the map?" but "can a weak model enforce content-honesty and a
   finish-to-green claim, and stay on the vendored engine, without a stronger model watching?"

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
