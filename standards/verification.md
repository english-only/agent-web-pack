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

## Interrupted runs

When a run ends without a measured done-claim — quota cut, network loss, the agent stopped before
verifying — write an `INCOMPLETE` marker file in the working directory. It names the run, the
fixture or page, what was changed before stopping, and which checks did not run.

Consumers check for the marker before trusting any "done" claim: a page with an `INCOMPLETE`
marker reads as a plausible restyle but unverified; the marker is the signal to re-run the gate
before shipping.

## What to report

State what changed, which files, what you ran, the exit code and the relevant output, and what you
did not or could not verify. Silence about an unrun check reads as "not run".

## Content honesty

Placeholder or invented content is a fault to fix, not a style to preserve. If `measure.mjs`
reports placeholder tells, or a page carries invented testimonials, statistics, team members or
client names, a redesign may not be claimed done while they remain — unless the person
explicitly says to leave the copy alone, in which case say the failures are declined and still
show them. "Out of redesign scope" does not make a fake proof go away. The five rules and the
two checkers live in `.agents/skills/content-honesty/SKILL.md`.

## The defaults

These cover most of what a website needs. Apply them unless the project already decides
otherwise — a project's own tokens and conventions always win. `CHARTER.md` states the pack's
scope; this file states when work counts as done.

**Content before either.** A page that says nothing can't be rescued by spacing. Placeholder
copy, zero-value stats and duplicated case studies are content faults, not styling faults —
name them before touching the design.

**Hierarchy before decoration.** Every screen needs one thing the eye lands on first. If two
things compete, nothing leads.

**Two gaps, not one.** Tight spacing inside a group, generous spacing between groups. Even
spacing everywhere reads as a form.

**Fewer type sizes, bigger steps.** Three or four sizes with distinct jobs beat six
near-identical ones. Body line length lands around 45 to 75 characters.

**One accent.** The accent colour belongs to the primary action. Everything else is surface or
ink. Never carry meaning in colour alone.

**Motion earns its place.** It shows state, cause or focus, or it doesn't exist. Short
entrances, shorter exits, nothing longer than half a second. Honour `prefers-reduced-motion`.

**Every state exists.** Loading, empty, error, disabled, focus. A screen missing its empty and
error states isn't finished, even if the happy path looks right.

**Mobile is its own layout.** Not a shrunken desktop. Check the narrow width, don't infer it.

**Say what you didn't verify.** Local is not deployed, compiled is not tested.

**Run the break-it and security checklists.** Before declaring a web app done, run
`standards/break-it-and-scaling.md` (§6) and `standards/security-checklist.md`, and fix
every failure.
**Never invent a value.** Not a colour, spacing value, radius, shadow or font size when the
project has tokens. Use what's there; if there are none, propose the scale in
`tokens/core.tokens.json` and say you're proposing it.

**Never add a dependency without asking**, and never add one that duplicates something the
project already has.

## Instruments at a glance

Before claiming a visual, responsive or accessibility change is done, run `scripts/measure.mjs`.
It reports type sizes and the steps between them, characters per line, spacing tiers, contrast
failures, accent count, heading order, overflow, tap targets, unlabelled fields, missing alt
text, images without dimensions at phone widths, and whether motion still runs under reduced
motion. Add `--seo` for titles, descriptions, canonical and share cards. If you couldn't run it,
say so.

Before claiming a redesign landed, run `scripts/compare.mjs <before> <after> --route redesign`
and show the side-by-side. Under ten percent changed is invisible; under thirty-five it is a
tidy-up, not a redesign. After a repair, pass `--route repair`: a small number is the right
answer there, because the look should be preserved.

Before claiming a page is fast, run `scripts/perf.mjs`. It reports LCP, CLS, TTFB, transfer
weight and JS weight against budgets. INP is not measured; say that rather than implying it is.

The instruments bring their own headless browser. Do not start a server, install Playwright, or
go looking for a browser tool — running the script is the whole step.
