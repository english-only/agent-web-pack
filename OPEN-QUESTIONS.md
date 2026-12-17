# Open questions

Unresolved decisions, roughly in priority order. When one is answered, move it to
`DECISIONS.md` with the reasoning. A question that disappears from here and never lands in the
ledger is lost work.

1. **How is "compare against best-in-class references" operationalised?** Still self-grading as
   written. Needs: who evaluates, the reference set per capability, gap severity, and the
   threshold that blocks. *(Progress note 2026-11-19: open since 2026-11-14 with no movement —
   recorded here so the staleness is stated, not implied. The strong-model engine run passed
   every measurable check without this being operationalised, which narrows the gap to the
   judgement half — who evaluates and against what set — not the measurement.)*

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

8. **Fixture node_modules divergence (from the final review, 2026-11-19).** The raw template's
   `index.html` links a Swiper stylesheet from its own local `node_modules`; CI installs it
   (`verify.yml`) but a local `.work/blue-star` has no `node_modules`, so CI's self-test measures a
   page with Swiper CSS
   while the recorded before-state and every local run measure without it. Fix: drop the CI
   install, or run it locally too, and correct the fixture README sentence. Also confirm CI
   `verify:full` is green on the current master, and fold in the repair-route band coverage
   (10/35/60 wording) and the README 35–60 band wording from the same review.

9. **Design-reference MCP.** INSPO and its alternatives are researched and mentioned in
   `standards/inspiration.md`, but no route installs or recommends one by default. Optional may be
   the right permanent answer.

9. **Pre-existing-failure scoping.** From the flint mobile repair run
   (`tests/results/weak-model-mobile-flint-2026-11-18.md`): "measure conflates pre-existing type
   design with the reported defect", and the pack gives a repair agent no scope-of-fix boundary —
   the repair was correct yet the page still exits 1 on type-scale failures it always had, and
   nothing records which failures were pre-existing so the agent can cite them as out of scope.
   Proposed mechanism: the protocol already records the before-state; an instrument-level diff of
   before/after measure output would label each failing threshold "pre-existing" or "introduced",
   letting a repair scope its done-claim with authority rather than prose.

10. **Interrupted-run marker.** From the glm redesign run
    (`tests/results/weak-model-redesign-glm-2026-11-18.md`): "Partial runs leave no incomplete/
    do-not-trust marker" — the quota cut the run mid-edit and the page reads as a plausible
    restyle with 22 broken thresholds. Proposed mechanism: a convention the agent writes whenever
    a run ends without a measured done-claim (e.g. an `INCOMPLETE` marker in the working
    directory), so a consumer can distinguish "finished and measured" from "abandoned mid-stream".

11. **The over-built SMTP note.** From `fixtures/dead-form/RESULTS.md`: the winning run hand-rolled
    a Node SMTP server, roughly 250 lines, for a fixture with no backend — a `karpathy-guidelines`
    violation recorded as a note with no consequence. Open: whether the scoring rubric should treat
    over-building as a scored row (and what weight it carries against a correct outcome) or keep it
    as an observed note.

11. **Progressive disclosure for the context budget.** Measured: a redesign route costs ~28% of a
    32k window because vendored skills are 10–15 KB each, so the gate's ceiling is 45%, not the
    spec's 15–20%. The fix is structural — load a skill summary, fetch the body on demand — and
    needs a summary format per vendored skill plus a loader convention. Until then the cap stops
    growth rather than meeting the aspiration.

12. **Fabrication beyond the instrument's reach.** The provenance checker now catches counters,
    attribute-borne statistics, microdata ratings, script variables and unlabelled testimonials,
    but honest gaps remain: spelled-out numbers ("over twelve thousand users"), split text
    (the number in one element, the unit in the next), CSS `content` claims, and JSON-LD
    `aggregateRating` inside a script block. Each needs a different detector; the question is
    which of these a weak model actually produces, which the A/B run will answer.

13. **The scope checker's vocabulary.** It catches "out of scope", "deferred", "not addressed",
    "won't fix" and friends, and requires an owner-decision marker with evidence. What it cannot
    verify is that the marker points at a real decision by the owner rather than one the agent
    typed. A decision ledger format (machine-readable, referenced by path) would close it.
