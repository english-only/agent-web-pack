---
version: alpha
name: "Blueprint — SaaS / product theme"
description: Industry theme preset theme/saas — copy this file as the start of a project DESIGN.md and replace every brief answer with the project's own.

# Pack extension notes (see assets/manifest/design-md/template.md): the six
# batch-one brief fields are required and land in their mapped sections below;
# the batch-two execution fields are optional context this preset pre-answers.
# Every token is referenced by a section or component — no orphans — and the
# lint computes WCAG contrast from the hex values in this file.

brief:
  purpose: "Ship the product story in one scroll — feature, proof, price, start."
  audience: "Growth-stage SaaS teams evaluating tools against a renewal deadline."
  industry: "B2B software — product-led tools sold on a pricing page."
  tone: "Crisp, confident, data-forward."
  success_criterion: "Trial starts reach 8% of pricing-page visits within one quarter."
  chosen_direction: "Blueprint — cool near-white surfaces, crisp blue, mono metadata."
  scale: "One marketing site plus a docs shell, updated weekly by the team."
  constraints: "No stock photography; screenshots only, kept current with the product."
  content: "Marketing owns the copy, product owns the screenshots, both ship weekly."
  pages: "Home, Product, Pricing, Docs, Changelog."
  integrations: "Auth-gated trial signup and a status-page embed; no CMS."
  deadline: "Ship with the next quarterly release."

colors:
  surface: "#F8FAFC"
  surface-raised: "#FFFFFF"
  ink: "#0F172A"
  ink-muted: "#475569"
  border: "#E2E8F0"
  accent: "#2563EB"
  accent-ink: "#FFFFFF"

typography:
  display:
    fontFamily:
      - Inter
      - system-ui
      - sans-serif
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.5px
  title:
    fontFamily:
      - Inter
      - system-ui
      - sans-serif
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0px
  body:
    fontFamily:
      - Inter
      - system-ui
      - sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0px
  meta:
    fontFamily:
      - IBM Plex Mono
      - ui-monospace
      - monospace
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px

rounded:
  sm: 6px
  md: 10px
  lg: 16px
  full: 9999px

motion:
  fast:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  reveal:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)

components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.sm}"
    padding: 12px
    typography: "{typography.meta}"
  link-inline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.accent}"
  card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "{spacing.lg}"
  caption:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
---

## Overview

Blueprint is an industry preset, not a blank slate: it exists so a site for this field starts from tokens that already fit it instead of the default purple gradient. `{brief.purpose}`

The preset is judged the same way any build is — success is measured, not felt: Trial starts reach 8% of pricing-page visits within one quarter `{brief.success_criterion}`

Chosen direction: `{brief.chosen_direction}` Every token below serves it; anything that does not is out.

## Colors

Cool near-whites keep screenshots and charts honest against the page; one crisp blue does every interactive job, and nothing else competes with it. `{brief.industry}`

- **Cool ground (`{colors.surface}`):** the page foundation.
- **Card white (`{colors.surface-raised}`):** cards and raised panels, one step lighter than the surface.
- **Slate 900 (`{colors.ink}`):** headlines and body text.
- **Slate 600 (`{colors.ink-muted}`):** captions, metadata, anything that may recede.
- **Hairline (`{colors.border}`):** hairline rules and field outlines — borders never carry text, so they are not contrast-checked.
- **Crisp blue (`{colors.accent}`):** the single accent, for the primary action only.
- **White on blue (`{colors.accent-ink}`):** text that sits on the accent.

## Typography

One family, four jobs. Inter covers display through body with weight doing the hierarchy; mono metadata marks the numbers, versions and plan codes. The register it serves is `{brief.tone}`.

- **Display (`{typography.display}`):** the page-level headline — set large, left-aligned, used sparingly.
- **Title (`{typography.title}`):** section and card titles.
- **Body (`{typography.body}`):** running text, never below 16px.
- **Meta (`{typography.meta}`):** labels, buttons and metadata — uppercase by convention, with tracking doing the work.

## Layout

A single-column reading flow on mobile; a 12-column grid with a 1200px max width on desktop. Spacing runs on a strict rhythm: `{spacing.xs}` for micro-adjustments, `{spacing.sm}` between a label and its field, `{spacing.md}` inside a group, `{spacing.lg}` between groups, and `{spacing.xl}` between page bands. Tight inside, generous between — never even spacing everywhere.

## Elevation & Depth

Flat. Hierarchy comes from the cool ground surface against card white cards and from type size, not from shadows; `{colors.surface-raised}` is the elevation system. Motion stays out of the layout's way: 120ms for state, 200ms for entrances.

## Shapes

Corners stay consistent: `{rounded.sm}` on controls, `{rounded.md}` on cards, `{rounded.lg}` on large panels, `{rounded.full}` only for circular icon buttons. Never mix rounded and sharp corners in one view.

## Motion & Micro-interaction

Motion communicates state, never decorates. State feedback lands within `{motion.fast}`; surfaces enter with `{motion.reveal}`. Entrances decelerate, nothing loops, and `prefers-reduced-motion` turns both off — the interface must remain fully usable with motion disabled.

## Voice & Content Strategy

Short declarative sentences, second person, and every claim next to its metric — a buyer is scanning for the reason to start a trial.

- **Register:** written for `{brief.audience}` — scan first, read second.
- **Capitalization:** sentence case everywhere, including buttons.
- **Button labels:** verb phrases naming the outcome, never "Submit" or "OK".
- **Empty and error states:** say what belongs in the list and offer the single next action.

## Components

- **button-primary** — the only component allowed to wear `{colors.accent}`; one per view.
- **link-inline** — inline links in the accent on surface.
- **card** — the workhorse container on the raised surface.
- **caption** — muted metadata and helper text.

## Do's and Don'ts

- Do use the accent for the single most important action per screen.
- Don't introduce a second accent colour; `{colors.accent-ink}` exists only to sit on `{colors.accent}`.
- Do keep every text/background pair at WCAG AA (4.5:1) — the lint computes it from the hex values above.
- Don't set body text below the `{typography.body}` size, or space components by eye instead of the spacing scale.
