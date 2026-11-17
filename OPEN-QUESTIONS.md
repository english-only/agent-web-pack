# Open questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

1. **Which failures block?** `measure.mjs` exits non-zero, and `verify` gates the pack itself,
   but the pack never says whether a broken threshold should stop an agent mid-task or just be
   reported. The charter's PASS/FAIL still has no list of mandatory checks for a *project*.

2. **How is "compare against best-in-class references" operationalised?** Still self-grading as
   written. Needs: who evaluates, the reference set per capability, gap severity, and the
   threshold that blocks.

3. **Install-time mode.** Is the lean / guided split approved, and which ships by default? See
   proposed rows P1 and P2.

4. **Is INSPO recommended or merely optional?** Optional is settled; whether the pack nudges
   the agent toward a design-reference MCP is not. No MCP is required, by design.

5. **Does the governance charter get rewritten for website scope?** It was written when the
   pack claimed full-stack application scope. Several of its domains are now out of scope.

6. **Weak-model validation.** Nothing tests whether a 30B model follows the map, loads the
   right skill, or benefits from the measurement. `selftest` proves the checker works, not the
   agent.

7. **Real-world fixtures.** The landing fixture is borrowed and real; the mobile and form
   fixtures are written here. Worth adding one real page per route when a good one turns up.

8. **Upstream drift.** Three borrowed skills are pinned. Nothing checks whether upstream has
   moved; the update procedure in `THIRD-PARTY.md` is manual.

9. **Reference sources for design.** The route for "I need ideas" does not exist yet. INSPO,
   A1 and Made Good Designs are researched but unrouted; a `find-direction` entry would need a
   clear rule about copying versus referencing.

10. **~~Performance as its own route.~~ Resolved.** A route exists (`performance`,
    `core-web-vitals`) and `scripts/perf.mjs` measures LCP, CLS, TTFB and weight. INP remains
    unmeasured, and the script says so.
