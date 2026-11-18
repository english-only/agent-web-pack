# Open questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

1. **Which failures block?** `measure.mjs`, `compare.mjs` and `perf.mjs` all exit non-zero, and
   `verify` gates the pack itself, but the pack never says whether a broken threshold should stop
   an agent mid-task or only be reported. The charter's PASS/FAIL has no list of mandatory checks
   for a *project*.

2. **How is "compare against best-in-class references" operationalised?** Still self-grading as
   written. Needs: who evaluates, the reference set per capability, gap severity, and the
   threshold that blocks.

3. **Install-time mode.** Is the lean / guided split approved, and which ships by default? See
   proposed rows P1 and P2 in the ledger.

4. **Does the governance charter get rewritten for website scope?** It was written when the pack
   claimed full-stack application scope. Several of its domains are now out of scope.

5. **Weak-model validation.** Nothing proves a 30B model follows the map. A first attempt with
   `bailu-2.7-lite` stalled on a provider stream error before it changed a file; it had loaded
   `fix-mobile-layout` correctly, which is all that run established. Needs a clean retry.

6. **The style question in a non-interactive run.** The engine asks which direction to take; the
   pack authorises a provisional choice. That is a guess. The completed run passed every measurable
   check, but an earlier set of twelve type sizes in the same direction had to be rejected. Whether
   the right answer is "guess and declare" or "refuse and ask" is still open.

7. **INP is unmeasured.** LCP, CLS and TTFB are measured by `scripts/perf.mjs`; INP needs real
   interaction. Either add an interaction script or keep saying it is unmeasured.

8. **Our three remaining skills.** `visual-polish`, `fix-mobile-layout` and `wire-a-form` are
   authorless in the sense that no permissive upstream states those policies. If one appears —
   especially for mobile repair — they should be replaced the way `seo` and `accessibility` were.

9. **Real-world fixtures.** The landing fixture is borrowed and real; the mobile and form fixtures
   are written here. Worth adding one real page per route when a good one turns up.

10. **Upstream drift.** Ten borrowed skills are pinned to commits. Nothing checks whether upstream
    has moved; the update procedure in `THIRD-PARTY.md` is manual and run by a person.

11. **Design-reference MCP.** INSPO and its alternatives are researched and mentioned in
    `standards/inspiration.md`, but no route installs or recommends one by default. Optional may be
    the right permanent answer.
