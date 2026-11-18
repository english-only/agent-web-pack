# Audit: process skills (2026-11-19, read-only)

## S1 — No review protocol anywhere; 43 commits in one day went to master with zero review evidence

- CONTRIBUTING.md and RELEASE.md contain no review requirement; every "review" hit in the docs is about design review of web pages, never review of the pack's own changes.
- 43 commits since 2026-11-17, all direct on master, zero merges, no review record for any of them (1.2.0 vendoring, gate changes, ledger rows 48–69).
- **Fix:** add a "Review" section to CONTRIBUTING.md: (a) before pushing a batch, dispatch one fresh-context reviewer over the batch's commit range (requesting-code-review's code-reviewer.md); (b) record the verdict — findings, fixes, declined minors — in the ledger or tests/results/; (c) RELEASE.md gains a checkbox: "whole-branch review ran; Critical/Important findings fixed or ledgered."

## S2 — Release/finishing gap: verify green → push, nothing between; no tag has ever existed

- RELEASE.md says "before tagging" but `git tag` is empty — the checklist has never produced its artifact.
- **Fix (single-owner lightweight):** end every batch with (1) green verify:full, (2) a one-line integration record in CHANGELOG or ledger (date, commit range, review note), (3) a semver tag at each version bump (1.2.0 exists in CHANGELOG, untagged).

## S3 — Planning hygiene: no plan of record on master; BUILD-PLAN.md status line now false

- BUILD-PLAN.md:9 says "a redesign re-run … is in progress" — completed 2026-11-17. The pack's own rule (never present an unverified claim as checked) applied to itself is violated.
- No `plans/` directory on master; the harden worktree already uses `plans/harden-weak-model-2026-11-18.md` — convention exists in one place but is codified nowhere.
- **Fix:** (a) correct BUILD-PLAN.md:9, mark BUILD-PLAN as a historical snapshot at 1.2.0; (b) add the `plans/YYYY-MM-DD-<topic>.md` convention to CONTRIBUTING.md with the rule that a plan's status line updates when its work lands; (c) next iteration's plan needs task-level steps with test-first ordering and a Review Focus section.

## S4 — Debugging discipline: mostly strong; three recorded failures have neither fix nor open question

- tests/results/weak-model-mobile-flint: "measure conflates pre-existing type design with the reported defect" and "no scope-of-fix boundary" — real pack defects, not in OPEN-QUESTIONS.
- tests/results/weak-model-redesign-glm: "partial runs leave no incomplete/do-not-trust marker" — no fix, no open-question row.
- fixtures/dead-form/RESULTS.md: "Over-built (hand-rolled SMTP)" — a karpathy-guidelines violation left as a note with no consequence.
- **Fix:** each gets an OPEN-QUESTIONS row with a proposed mechanism, or a decision row explaining why no action.

## S5 — Brainstorming gap: five consequential decisions with no recorded alternatives

1. Row 2 (scope) — no narrower/broader comparison.
2. Row 9 (no router sub-agent) — router vs index-first hybrid never weighed.
3. Row 20 (five target harnesses) — no record of which were considered.
4. Row 25 (four homes, one job each) — the structural core; no alternative arrangement recorded.
5. Row 36 (Terrazzo→ajv) — only two candidates weighed.
- **Fix:** no re-litigation — add an "Alternatives considered" clause to CONTRIBUTING.md's decision-recording section and a one-line alternatives note to these five rows from surviving context.

## S6 — Smaller doc-contract breaks

- DECISIONS.md: row 15 missing (jumps 14→16); row 44 is a malformed table row (five cells in a four-column table, date column corrupted).
- tests/README.md:78–80 points results only at fixtures/*/RESULTS.md; tests/results/ weak-model files are orphaned from the protocol doc.
- OPEN-QUESTIONS.md item 1 open since 2026-11-14 with no progress note — stale.
- AGENTS.md:27 "Its material is checked" overpromises for the pack's own process (no review gate exists — S1).

## Clean

- dead-form and broken-mobile RESULTS docs do root-cause-then-fix properly (systematic-debugging Phase 1→4).
- The instrument-hardening loop (self-test asserting detectors still detect; DECISIONS row 41) follows the debugging skills closely.
