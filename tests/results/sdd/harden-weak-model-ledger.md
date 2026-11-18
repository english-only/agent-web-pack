# SDD ledger — plan: plans/harden-weak-model-2026-11-18.md

BASE: 4459999 (worktree harden-weak-model, branch of master)

## Pre-flight rulings

- T1 image references use markdown link syntax, not bare backtick paths (check:links resolves repo-relative backticks).
- T2 defers to AGENTS.md as the always-loaded statement; route files carry the application, not a second authority.
- T3 appends a `--route repair` assertion to check:compare; the existing `'0% of'` assertion stays verbatim.

## Progress

- Dispatched T1 (ses_e1178407bffev6TldEi6TqMHub) and T2 (ses_e117824b5fferCQkdPAgB2zxl7) — Ruling: two implementers share the worktree, so T2 was told to wait for a clear .git/index.lock and stage only its own paths. Cost if wrong: a collided git index, visible as a failed commit.
- T1 report: DONE_WITH_CONCERNS. Ruling: the mixed commit c94dcf0 was split by T2 (soft-reset, recommit 5b7da70); T1 re-commits its restored files on top. Cost if wrong: none — the split is verifiable in git.
- T2 report: done, commit 5b7da70, verify exit 0. Environment note for T4: worktree needs .venv (python3 -m venv .venv && .venv/bin/pip install skills-ref) — already set up by T2.
- Ruling: worktree was detached-HEAD; branch harden-weak-model created at 5b7da70. Cost if wrong: none, commits preserved either way.
- Ruling: the two task reviews will be dispatched after T1's re-commit, each with its own diff range (T2: 4459999..5b7da70; T1: 5b7da70..tip) so the mixed-commit history does not blur the reviews.
- Audit (process) received: S1 no review protocol, S2 no tag/finishing record, S3 stale BUILD-PLAN status + no plans/ convention, S4 three un-tied failure notes, S5 five decisions without alternatives, S6 row 15 missing + row 44 malformed + tests/README orphaned results. Full text handed to plan-2 authoring.
- T1 review: Spec ✅, quality Approved. Reviewer could not verify image pixels from diff — controller inspected all three PNGs visually: flint (template→"quiet instrument" cream/Manrope restyle, matches 32% tidy-up reading), glm (template→"We design and build digital products" display-type restyle, matches 37%), mobile (Ridgeway Joinery, near-identical before/after, matches 1% surgical repair). ⚠️ item resolved.
- T1: minor (deferred): missing blank line above "- Meaning for a repair:" list item in the mobile results doc. T1: minor (deferred): embeds placed mid-list rather than at section end (cosmetic).
- Task 1: complete (commits 5b7da70..044848f, review clean, 2 parked cosmetics)
- T2 review: Spec ✅, quality Approved. ⚠️1 (version-bump rule source): Ruling — task-2-brief.md was never generated; the version-bump rule lived in the dispatch prompt, and the bump (1.2.0→1.2.1, policy-level addition) matches it. Process slip: controller must always run task-brief before dispatch. ⚠️2 (T1 restoration): resolved — 044848f verified.
- Task 2: complete (commits 4459999..5b7da70, review clean)
- T3 report: complete, af9619d, check:compare + verify exit 0. Reviewer dispatched (ses_e0f694f41ffeIpH7LiBIccuBRc).
- T3 review: Spec ✅, quality Approved; reviewer verified the 'surgical' grep only matches the repair branch and ran both assertions (exit 0). Minor (deferred): README repair-reading simplification (10-35% is "borderline", not outright success) — consistent with AGENTS.md wording, optional polish.
- Task 3: complete (commits 044848f..af9619d, review clean, 1 parked cosmetic)
- T4 report: complete, 17508b8 (plan of record committed), verify:full exit 0 first run after one-time fetch.sh. Concerns: unrelated untracked plans/close-audit-findings-2026-11-19.md left alone (correct — plan 2's file).
- Task 4: complete (commits af9619d..17508b8, verify:full green)
- Deferred minors for final-review triage: (1) mobile results doc missing blank line above "- Meaning for a repair:"; (2) embeds placed mid-list (cosmetic); (3) README repair-reading simplification (10-35% is "borderline", not outright success) — consistent with AGENTS.md, optional.
