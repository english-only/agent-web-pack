# Open Questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. Don't answer here without recording it there — a
question that disappears from this file and never lands in the ledger is lost work.

1. **Which checks are mandatory?** The charter says PASS means "all mandatory checks
   succeeded", but no list of mandatory checks exists. Until it does, PASS/FAIL cannot be
   falsified. Biggest hole in the governance material.

2. **How is the success criterion operationalised?** "Compare against industry standards and
   best-in-class references" is self-grading as written. Needs: who evaluates (not the
   builder), the fixed reference set per capability, how gaps are severity-ranked, and what
   threshold blocks.

3. **~~Which harnesses does this ship for?~~ Resolved.** opencode, DeepSeek Harness, Cline,
   Aider and Goose, on one canonical `AGENTS.md` plus `.agents/skills/`, with thin adapters.
   See rows 20 and 21. Claude Code is covered by two symlinks (row 23).

4. **Install-time mode.** Is the lean / guided mode approach approved, and which one ships as
   the default? See proposed rows P1 and P2 in the ledger.

5. **Twelve-domain scope vs website scope.** The earlier charter's domain list was written for
   full software engineering. It needs trimming to website depth (ledger row 2).

6. **Map granularity.** How many plain-language jobs the index splits into. Too few and the
   agent reads the wrong file; too many and the index stops fitting in one read.

7. **Borrowed-skill licence policy.** MIT is simple. What happens with non-permissive,
   unlicensed or unattributed skills — exclude, or include with a flag?

8. **Is INSPO recommended or merely optional?** Optional is settled; whether the pack nudges
   the agent toward it by default is not.

9. **Does the governance charter survive the scope narrowing**, or does it need a rewrite for
   website scope now that application-scale domains are out?

10. **How big is "one short worked example"?** A line of before/after, or a small snippet of
    reasoning. This decides the pack's total size and therefore how much of it fits in
    context.

11. **Weak-model validation plan.** Nothing tests the assumption that examples help a 30B
    model until something does. Decide the smallest honest test once there is material to
    test.
