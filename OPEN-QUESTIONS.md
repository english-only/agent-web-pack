# Open questions

Unresolved decisions, in rough priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

1. **Which failures block?** `measure.mjs` exits non-zero on twelve thresholds, but the pack
   never says whether a broken threshold should stop the agent or just be reported. Related:
   the charter's PASS/FAIL still has no list of mandatory checks.

2. **How is "compare against best-in-class references" operationalised?** Still self-grading as
   written. Needs: who evaluates, the reference set per capability, gap severity, and the
   threshold that blocks.

3. **Install-time mode.** Is the lean / guided split approved, and which ships by default? See
   proposed rows P1 and P2 in the ledger.

4. **Is INSPO recommended or merely optional?** Optional is settled; whether the pack nudges
   the agent toward a design-reference MCP is not. No MCP is required, by design.

5. **Does the governance charter get rewritten for website scope?** It was written when the
   pack claimed full-stack application scope. Several of its domains are now out of scope.

6. **Weak-model validation.** Nothing tests the assumption that the examples and the
   measurement help a 30B model, or that a model follows the map at all. The self-test proves
   the *checker* works, not the agent.

7. **Real-world fixtures.** The generic landing fixture is borrowed and real. The mobile and
   form fixtures are written here, which makes them controlled but less representative. Worth
   adding one real page per route when a good one turns up.

8. **Upstream drift.** Two borrowed skills are pinned. Nothing currently checks whether
   upstream has moved; the update procedure in `THIRD-PARTY.md` is manual.
