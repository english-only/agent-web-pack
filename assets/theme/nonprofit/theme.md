---
version: alpha
name: "Civic Notice — Nonprofit / civic theme"
description: Industry theme preset theme/nonprofit — copy this file as the start of a project DESIGN.md and replace every brief answer with the project's own.

# Pack extension notes (see assets/manifest/design-md/template.md): the six
# batch-one brief fields are required and land in their mapped sections below;
# the batch-two execution fields are optional context this preset pre-answers.
# Every token is referenced by a section or component — no orphans — and the
# lint computes WCAG contrast from the hex values in this file.

brief:
  purpose: "Turn care into commitment — give clearly, volunteer once, stay informed."
  audience: "First-time donors who give small and monthly, and volunteers who give time."
  industry: "Civic and charitable work — community programmes funded by small gifts."
  tone: "Plain-spoken, hopeful, accountable."
  success_criterion: "Monthly recurring donations reach 250 new donors in the first year."
  chosen_direction: "Civic Notice — white paper, slate ink, one warm green."
  scale: "Six pages, seasonal campaigns layered on top, no login."
  constraints: "Every claim links to a published report; no unverifiable impact numbers."
  content: "Programme teams supply impact data; comms edit it to plain language."
  pages: "Home, Programmes, Impact, Donate, Volunteer, Contact."
  integrations: "A donation processor and a mailing-list signup; no member portal."
  deadline: "Live before the end-of-year giving season."

colors:
  surface: "#FFFFFF"
  surface-raised: "#F2F5F3"
  ink: "#1E2A26"
  ink-muted: "#54615B"
  border: "#DCE3DF"
  accent: "#2E6B45"
  accent-ink: "#FFFFFF"

typography:
  display:
    fontFamily:
      - Public Sans
      - system-ui
      - sans-serif
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.25px
  title:
    fontFamily:
      - Public Sans
      - system-ui
      - sans-serif
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0px
  body:
    fontFamily:
      - Public Sans
      - system-ui
      - sans-serif
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0px
  meta:
    fontFamily:
      - Public Sans
      - system-ui
      - sans-serif
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 1px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px

rounded:
  sm: 4px
  md: 8px
  lg: 16px
  full: 9999px

motion:
  fast:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  reveal:
    duration: 240ms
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

Civic Notice is an industry preset, not a blank slate: it exists so a site for this field starts from tokens that already fit it instead of the default purple gradient. `{brief.purpose}`

The preset is judged the same way any build is — success is measured, not felt: Monthly recurring donations reach 250 new donors in the first year `{brief.success_criterion}`

Chosen direction: `{brief.chosen_direction}` Every token below serves it; anything that does not is out.

## Colors

White paper and slate ink read like a well-kept public notice; one warm green marks every way to help. No colour is decorative — accountability sets the palette. `{brief.industry}`

- **Paper (`{colors.surface}`):** the page foundation.
- **Notice board (`{colors.surface-raised}`):** cards and raised panels, one step lighter than the surface.
- **Slate pine (`{colors.ink}`):** headlines and body text.
- **Quiet slate (`{colors.ink-muted}`):** captions, metadata, anything that may recede.
- **Ledger line (`{colors.border}`):** hairline rules and field outlines — borders never carry text, so they are not contrast-checked.
- **Warm green (`{colors.accent}`):** the single accent, for the primary action only.
- **White on green (`{colors.accent-ink}`):** text that sits on the accent.

## Typography

Public Sans throughout, because a civic voice should not spend its budget on fonts. Body sits at 17px so reports stay readable for everyone. The register it serves is `{brief.tone}`.

- **Display (`{typography.display}`):** the page-level headline — set large, left-aligned, used sparingly.
- **Title (`{typography.title}`):** section and card titles.
- **Body (`{typography.body}`):** running text, never below 16px.
- **Meta (`{typography.meta}`):** labels, buttons and metadata — uppercase by convention, with tracking doing the work.

## Layout

A single-column reading flow on mobile; a 12-column grid with a 1200px max width on desktop. Spacing runs on a strict rhythm: `{spacing.xs}` for micro-adjustments, `{spacing.sm}` between a label and its field, `{spacing.md}` inside a group, `{spacing.lg}` between groups, and `{spacing.xl}` between page bands. Tight inside, generous between — never even spacing everywhere.

## Elevation & Depth

Flat. Hierarchy comes from the paper surface against notice board cards and from type size, not from shadows; `{colors.surface-raised}` is the elevation system. Motion stays out of the layout's way: 120ms for state, 240ms for entrances.

## Shapes

Corners stay consistent: `{rounded.sm}` on controls, `{rounded.md}` on cards, `{rounded.lg}` on large panels, `{rounded.full}` only for circular icon buttons. Never mix rounded and sharp corners in one view.

## Motion & Micro-interaction

Motion communicates state, never decorates. State feedback lands within `{motion.fast}`; surfaces enter with `{motion.reveal}`. Entrances decelerate, nothing loops, and `prefers-reduced-motion` turns both off — the interface must remain fully usable with motion disabled.

## Voice & Content Strategy

Plain-spoken and accountable — every number names its source, and asks are specific.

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
