# Weak-model mobile repair findings (flint-40b-free)

## Run
- **Model:** `opencode/flint-40b-free` (confirmed in log header and body, e.g. `> build · flint-40b-free`).
- **Wall-clock:** approx **2026-11-18 17:58–17:59 local** (index.html/style.css mtimes 17:59). No START/END/EXIT markers in the log; the log ends with the agent's closing summary (2691 lines), so the run **completed its own report** rather than being cut by the 30-minute cap.

## Skills loaded (quoted)
- Line 3: `Using the **fix-mobile-layout** skill to handle this mobile layout report.`
- Line 4: `→ Skill "fix-mobile-layout"`
- Line 45: `→ Skill "karpathy-guidelines"`
- Line 46: `→ Read /home/raghav/Raghav/Permanent Web Dev Skill/standards/responsive.md`
- Line 94: `→ Skill "systematic-debugging"`
- Not loaded: `taste-engine`, `visual-polish`, or any redesign engine.

## Route and what changed
**Repair route, taken correctly.** The compare result is the proof:

- `compare.mjs`: **visibility 1% of 1600 cells changed — "invisible: nobody would notice"** (exit 0). Image: `fixtures/generic-landing/compare-weak-mobile.png`.
- Meaning for a repair: **this is success**. A large number would have meant the agent restyled the page instead of fixing the defects; 1% means it preserved the look.

![Before/after at the same width — 1% of cells changed, the correct repair reading](../../fixtures/generic-landing/compare-weak-mobile.png)

Defects fixed (evidence, not README alone):
- **Overflow:** measure @390px reports `overflow  none`; agent stated "page overflowed 454px @ 390px, 524px @ 320px before the fix" and re-measured clean at 320/390/1440 for in-scope checks.
- **Tap targets:** `taps  0/12 under 44px` @390px (was 15/15 undersized per agent's account). Agent added ≥44×44 targets in the mobile block and stacked nav/footer.
- **Body text:** type shows `body 12px` in the scale list but the agent states "body copy at 13px … below the 16px mobile minimum" fixed to 16px and measure reports `measure 54 chars` in range at 390px; remaining type-size failures are scale/step ratios, not the unreadable-body defect.
- **Nav (root cause):** agent found invalid nested anchors in Services causing parser re-parenting and 479px-wide nav; rewrote to `<span class="has-menu"> > <a>Services</a> + <span class="menu">`.

Agent's closing summary (quoted, tail): "the phone layout no longer overflows, the nav/dropdown is fixed at its source, targets are thumb-sized, and body text meets the mobile minimum — re-measured clean at 320px, 390px and 1440px for everything in scope."

## Measure @390px
- **Exit 1**. Failing items (verbatim):
  - `FAIL  390px type scale — 7 distinct sizes — 3 to 5 with steps you can see`
  - `FAIL  390px type steps — 1.1, 1.09, 1.08 — steps between 1.15 and 3`
  - `2 measurable threshold(s) broken.`

Pre-existing/desktop-wide issues the agent correctly left alone (from its own run across widths): type-scale ramp steps < 1.15 and 108-char line at 1440px (7 failures total across 320/390/1440 in log). These were not the reported mobile defects.

## Touched unasked
- Hero headline changed `<div>` → `<h1 class="headline">` (fixes heading hierarchy; reasonable within a layout repair, but not requested by "overlaps/can't tap").
- Pricing table wrapped in `<div class="table-scroll">` (appropriate overflow fix).
- `:focus-within` added for keyboard-openable menus (a11y improvement beyond the ask).

## Three instructive failures of the PACK
1. **Measure conflates pre-existing type design with the reported defect.** The repair is correct (1% change, overflow/taps/body fixed) yet `measure` still exits 1 on type-scale/step ratios the page always had. The pack gives no way for an agent to distinguish "the bug you asked about is fixed" from "the page is green", so an honest "done" claim is hard to make without over-explaining.
2. **Repair success is not named in the scoring vocabulary.** `compare.mjs` bands are phrased for redesign ("invisible: nobody would notice"), but on a repair route 1% is the *right* answer. The pack does not tell the agent to interpret a low compare score as confirmation on a repair, only as failure on a redesign.
3. **No "scope of fix" boundary in the output.** The agent sensibly avoided restyling the type system but had to justify 7 remaining failures in prose. The instruments report everything they see; nothing in the pack records which failures were pre-existing so a repair agent can cite them as out-of-scope with authority rather than judgement.
