---
name: content
summary: What the page says — the claim, the proof, the wording, and the search and share plumbing around it.
assets: []
budgetBytes: 0
routes:
  - search-visibility
  - ui-copy
  - content-honesty
---

# Content

## When to use

"Write the copy", "better wording", "this error message is useless", "help me
rank on Google", "the link preview looks bad" — anything about what the page
asserts, promises or tells the reader.

## What to load

- `wensity-ui-copy` for voice, microcopy, errors and empty states;
  `standards/content.md` for the claim and the proof.
- `seo` and `standards/seo.md` when the request is ranking, meta tags or share
  cards.

## What to check

- Every page answers three questions above the fold: what this is, who it's
  for, what to do next. The headline names the offer, not the product.
- `node scripts/measure.mjs <file|url> --seo` for titles, descriptions,
  canonical and share cards; one h1; links that describe their destination.
- Structured data describes content actually on the page — a rating a visitor
  can't see gets rich results removed.
- Proof is real, current and attributable; when there is no proof, say less.

## Failure modes

- Framework talk in the body copy, lorem ipsum, "Awesome Project 1", stats at
  zero, stock portraits presented as a team.
- Invented testimonials, ratings or customer logos — deceptive, not tacky.
- Restyling a placeholder page instead of writing it.
- Keyword stuffing while the actual answer is worse than the alternatives.
- Two owners giving the page two different titles.
