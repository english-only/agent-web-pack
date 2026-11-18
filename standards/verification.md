# Verification

The pack does not stop you. It tells you what "done" means, and it requires evidence before that
word is used.

## The rule

Run the check, read the output, then say what happened. "Should pass", "looks fine" and "I fixed it"
are not results.

## Which checks belong to which claim

- **Visual, layout, responsive, accessibility, forms:** `node scripts/measure.mjs <url|file>` at the
  widths you changed. Add `--seo` for pages that will be indexed or shared.
- **A redesign is visibly different:** `node scripts/compare.mjs <before> <after> --out compare.png`,
  and look at the image. Under 10% is invisible, under 35% is a tidy-up.
- **Performance:** `node scripts/perf.mjs <url|file>`. A cold lab load, not a field score; INP is
  not measured.
- **A borrowed form sample:** `npm run check:form`, or the server started and exercised directly.
- **The pack itself:** `npm run verify` for content checks, `npm run verify:full` before a release.

The instruments bring their own headless browser. Running the script is the step.

## When a check fails

A failure during work is information: read it, fix the cause, measure again. A failure at the point
of claiming completion is a stop — the claim is not made, and the remaining failures are reported
with the exact command that produced them.

Weakening a threshold, skipping a fixture, or editing a test to match a bad result is not fixing the
cause. If the threshold is wrong, change it in `rulesets/thresholds.json`, state why, and update the
standard that cites it in the same change.

## What to report

State what changed, which files, what you ran, the exit code and the relevant output, and what you
did not or could not verify. Silence about an unrun check reads as "not run".
