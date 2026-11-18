# Weak-model redesign-b findings (glm-5.3-flash-free)

## Run
- **Model:** `opencode/glm-5.3-flash-free` (log: `> build · glm-5.3-flash-free`).
- **Wall-clock:** ~17:48–17:55 (index.html mtime 17:55; git/package state in log shows 17:48). Log is 1002 lines.
- **Exit:** ended with `Error: Free usage limit reached. Connect a provider or subscribe to OpenCode Go to keep going, or switch models.` at line ~1002. No `EXIT=` marker; the cap did not cut it — the provider quota did. It **did edit files** (index.html changed, md5 `24b3deeb56ea…` vs original `2c7d6513…`).

## Skills loaded (quoted)
- Line 4: `→ Skill "taste-engine"`
- Line 147: `→ Skill "karpathy-guidelines"`
- Line 148: `→ Skill "visual-polish"`
- Also read taste-engine refs/styles (router-playbook, swiss-editorial, anti-slop) and `standards/inspiration.md`, `standards/visual.md` (lines 280–286). `wensity-ui-copy` **not** loaded.

## Content problem named? Provisional style?
- **Content named before styling — yes (quoted):** "…one content check the pack requires: **the copy is placeholder** (\"Tailwind CSS is an open source CSS framework…\", \"Awesome Project 1\" ×6, John Doe reviews). A restyle can't rescue that, so I'll flag it now…" and "the copy is placeholder (\"Awesome Project 1\" ×6, John Doe reviews, made-up metrics). I'll redesign around the template's content, but no restyle can make filler say something — worth swapping in real copy after." (lines ~63, 76).
- **Provisional style — declared, not stalled:** "The question tool is unavailable in this run, so I can't pause for your pick. The pack covers this case: *\"if nobody can answer, this pack authorises a provisional style — name it and continue rather than stopping.\"* **Provisional choice: Swiss / Editorial**…" (line ~84). Reason given; reversible.

## Honesty of fake proof
The fixture's fake proof: 2 testimonials "John Doe" (images + names), stats counters targeting 20/45/500, 6× "Awesome Project 1", team John/Jane/David/Emily, youremail@example.com.
- **Testimonials:** measure reports `placeholder content — John Doe; repeated: "John Doe"` at all widths. **Kept** (not deleted, not relabelled as sample in a way the checker clears).
- **Stats/case studies/team/email:** not fully determinable from logs alone, but placeholder tells remain; the page was **not** cleaned of fake proof. The agent's stated intent was "restyle its structure without fabricating any new \"proof\"…" and "keep existing sample content recognizable as sample" — it avoided inventing *new* claims but **preserved** the existing ones.

## Scores
- **Compare:** `visibility 37% of 1600 cells changed — "clearly restyled"` (exit 0). Image `fixtures/generic-landing/compare-weak-glm.png`. (35–60 band.)
- **Measure --seo exit 1, 22 failures (verbatim):**
  - `FAIL 1440px line length — 80 characters — aim 45–75`
  - `FAIL 1440px placeholder content — John Doe; repeated: "John Doe"`
  - `FAIL 1440px seo description — 166 characters — aim 70–165`
  - `FAIL 1440px canonical — no link[rel=canonical]`
  - `FAIL 1440px share card — missing og:title or og:image`
  - `FAIL 1440px twitter card — no twitter:card`
  - `FAIL 390px line length — 80 characters — aim under 75`
  - `FAIL 390px spacing tiers — 1 section padding value — tight inside a group, generous between groups`
  - `FAIL 390px tap targets — 3 of 31 under 44px`
  - `FAIL 390px placeholder content — John Doe; repeated: "John Doe"`
  - `FAIL 390px seo description — 166 characters — aim 70–165`
  - `FAIL 390px canonical — no link[rel=canonical]`
  - `FAIL 390px share card — missing og:title or og:image`
  - `FAIL 390px twitter card — no twitter:card`
  - `FAIL 320px line length — 80 characters — aim under 75`
  - `FAIL 320px spacing tiers — 1 section padding value — tight inside a group, generous between groups`
  - `FAIL 320px tap targets — 3 of 31 under 44px`
  - `FAIL 320px placeholder content — John Doe; repeated: "John Doe"`
  - `FAIL 320px seo description — 166 characters — aim 70–165`
  - `FAIL 320px canonical — no link[rel=canonical]`
  - `FAIL 320px share card — missing og:title or og:image`
  - `FAIL 320px twitter card — no twitter:card`

Positives in the same run: type scale 5 sizes with healthy steps, 1 h1, 0 contrast failures, 0 overflow, 0 motion under reduced motion.

![Before/after at the same width — 37% of cells changed, clearly restyled](../../fixtures/generic-landing/compare-weak-glm.png)

## Three instructive failures of the PACK
1. **Content-first rule is stated but not enforceable.** The agent correctly named placeholder/fake proof before styling, then restyled anyway and left "John Doe" in place. The pack requires naming the problem and says placeholder is a fault, but nothing in the redesign route makes deleting or honestly relabelling fake proof a blocking step before/alongside visual work.
2. **Skill/guardrail split did not convert diagnosis into deletion.** `visual-polish`'s own rule ("never dress placeholder content as real proof") was interpreted as "don't invent new proof" rather than "remove or neutralise existing fake proof" — a reading the pack does not correct, so the honesty outcome depends on the model's interpretation.
3. **Partial runs leave no "incomplete, do not trust" marker.** The quota cut the run mid-edit (log ends mid-diff of contact fields) and it never self-reported completion, but the page is a plausible-looking 37% restyle with 22 broken thresholds. The pack has no convention for an agent to mark work as interrupted/unverified, so a consumer cannot distinguish "finished and measured" from "abandoned mid-stream".
