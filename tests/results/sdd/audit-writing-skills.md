# Audit: skills vs writing-skills standard (2026-11-19, read-only)

Auditor scope: every skill the pack ships, against /home/raghav/.agents/skills/writing-skills/SKILL.md.

## Critical

1. **taste-engine description summarizes workflow in the description** — `.agents/skills/taste-engine/SKILL.md:3` (979 chars). The description carries four process rules ("ask ONE style question and stop", "load its bundled style pack immediately and proceed WITHOUT asking again", "Preserve established styles for minor fixes", "for SEO-only tasks, load the SEO module"). Standard: description = When to Use, never What the Skill Does; agents that only see descriptions will act on the summary and skip the body. Fix (frontmatter only — body is upstream property): keep trigger phrases (build/create/design/redesign a website, portfolio, landing page, dashboard, mobile app, component, micro-interactions, hero sections; named aesthetics incl. claymorphism, frutiger-aero, brutalism, neo-brutalism, minimalism, bento, retro-pixel, art-deco, y2k-futurism, editorial, SEO), move behavioural sentences out. Target <500 chars.

## Important

2. **check-skills.mjs misses what the standard says matters** — `scripts/check-skills.mjs:29–63`. Missing: description length ceiling (spec max 1024, standard prefers <500 — taste-engine's 979 passes today); "Use when/Use for" trigger-format check; `version` presence (form-ux-skill lacks it); relative-reference integrity for paths mentioned in SKILL.md bodies. Also a wart: line 33 derives `vendored` from `text.split('---')[1]`, which breaks if frontmatter ever contains a literal `---` — parse the frontmatter block properly. Fix: extend the script (description length ceiling can live in a script constant or rulesets — not prose), trigger regex, version check for non-vendored skills, existsSync on repo-relative paths in skill bodies, proper frontmatter parsing.

3. **wire-a-form has no rationalization table or red-flags list** — whole file. It is the pack's most pressure-exposed discipline skill ("don't fake a success") and carries only positive policy. fix-mobile-layout has "What not to do"; visual-polish has "The failure modes"; wire-a-form has neither. Fix: add a short rationalization table ("it returns 200 today, it works" / "I'll test after deploy" / "a fake success page is fine for now") and a red-flags list keyed to "When to stop".

## Minor

4. **form-ux-skill frontmatter has no `version`** — add upstream version or vendored date like the wensity skills do. Frontmatter only.
5. **Vendored descriptions lead with what-it-does, not "Use when"** — seo, performance, accessibility, core-web-vitals, web-quality-audit, karpathy-guidelines. The addyosmani set has a second-sentence trigger list; karpathy opens with a what-it-does clause. Fix: reorder so the trigger clause leads (frontmatter only, one line each).
6. **Token efficiency above target in ours** — visual-polish 1105 words (target <500 for non-frequently-loaded), wire-a-form 695, fix-mobile-layout 638. Fix: compress visual-polish's worked example + failure modes ~150 words. Only alongside a tested edit.
7. **visual-polish references "the design engine" without naming it** — lines 3,16. Fix: name `taste-engine`.
8. **Naming style** — verb-first fix-mobile-layout vs noun-form others; gerund preference not met. Note only, no rename churn.

## Clean

- fix-mobile-layout and wire-a-form: references real; both have worked examples, ordered fixes, stop conditions.
- Our three skills' frontmatter: name/description/license/version present and conformant.
- All vendored skills: LICENSE files + THIRD-PARTY.md entries present; the gate's own scope is clean.
- Excluded as already covered by the harden plan: compare --route repair, content-honesty gates, vendored-engine default, evidence images.
