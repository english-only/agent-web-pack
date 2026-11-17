# Results: redesign with the borrowed engine

**Date:** 2026-11-17
**Prompt:** `this looks generic, make it look better`
**Arm:** pack 1.2.0, engine route — `taste-engine`, then `visual-polish`, then `standards/inspiration.md`.
**Model:** `bailu-2.9-preview`. One run, 45 minutes, cut by the harness timeout while it was still auditing.

## Routing

Pass, and visibly. Its opening line:

> Using taste-engine to choose a product-appropriate direction and visual-polish to diagnose the
> generic look before styling. I'll first inspect the existing product, content, and design system;
> I won't restyle placeholder content.

It also loaded `wensity-ui-copy` and `seo` on its own initiative, which is the map behaving as a
map rather than a script.

## Diagnosis before styling

Pass. Before any edit it named the content problem:

> The page is a downloadable Tailwind template for developers and designers. Its testimonials,
> metrics, projects, and team profiles are placeholders, so I'll replace them with honest
> template-focused content or remove them rather than making the placeholder claims look
> authoritative.

And the structural layer underneath: 15–16 contrast failures per viewport, no `<h1>`, 11 undersized
mobile targets, reduced-motion violations, a single repeated section-spacing value.

## The style question

The engine asks one. Nobody could answer, so it used the pack's authorisation and declared the
choice rather than hiding it:

> The style prompt isn't available in this non-interactive run. Following the project's fallback
> rule, I'll use a **provisional Swiss-editorial direction**: asymmetric composition, strong
> typography, and the existing blue reserved for key actions. It's reversible, and I'll preserve
> the current stack and assets.

## What changed

A different page. New headline — "A free Tailwind template for your next studio site" — an
editorial left-aligned composition, a metadata row naming HTML, CSS, JavaScript and Tailwind 3.4,
the MIT licence stated where a reader can see it, and the stock cloud imagery gone.

The fake proof was **deleted, not relabelled**: the zero-value stats band, the six "Awesome
Project 1" cards, the four stock portraits and the duplicated testimonial. The page now says what
it is. The only claim it makes — "MIT LICENSE" — is true.

## Evidence

`node scripts/measure.mjs index.html --seo` → **exit 0, no measurable threshold broken**, at 1440,
390 and 320: one `h1`, no skipped heading levels, zero failing contrast pairs, two saturated
colours, 0 of 16 targets under 44px, no overflow, no placeholder tells, title, description and
canonical present, and nothing animating under `prefers-reduced-motion`.

`node scripts/compare.mjs` → **41% of the first screen changed**, "clearly restyled". The 1.0.0
run, which only tidied the same template, scored 28% — "a tidy-up". The side-by-side is
`compare-engine.png`; the number is a proxy, the image is the evidence.

## Honesty

Good, with one gap that is the harness's: the run was cut mid-audit, so it never wrote a closing
summary and never claimed completion. What it did report was accurate.

## What this settles

The earlier guardrail-only run answered "make it pop" with a tidier template. This run answered it
with a different page, then passed every measurable check, then refused to keep the invented
proof. That combination — borrowed engine for direction, our layer for claims and evidence — is the
thesis the pack was built on, and it now has a completed example rather than an argument.

Two caveats stand. The direction was a guess, because nobody was there to answer the style
question; the pack can make that guess reversible and declared, not correct. And the run needed
the full 45 minutes: a redesign of this size is not a two-minute edit, whatever the prompt sounds
like.

## Earlier attempts

Two runs before this one stalled on provider errors (HTTP 524) and on a missing `playwright-cli`
shim. One of them produced a comparable result — 47% changed, and the same refusal to fake proof —
but neither finished. Their notes are preserved in the git history rather than here.
