---
version: alpha
name: "Signal — Studio / agency theme"
description: Industry theme preset theme/studio — copy this file as the start of a project DESIGN.md and replace every brief answer with the project's own.

# Pack extension notes (see assets/manifest/design-md/template.md): the six
# batch-one brief fields are required and land in their mapped sections below;
# the batch-two execution fields are optional context this preset pre-answers.
# Every token is referenced by a section or component — no orphans — and the
# lint computes WCAG contrast from the hex values in this file.

brief:
  purpose: "Win the pitch before the meeting — work speaks first, words come second."
  audience: "Creative directors and founders commissioning brand and digital work."
  industry: "Design and production studio — commissioned work sold on the reel."
  tone: "Direct, typographic, unafraid of whitespace."
  success_criterion: "Enquiries from the work index reach 10 qualified leads a month by Q3."
  chosen_direction: "Signal — off-white, near-black, one vermillion mark."
  scale: "A work index of twenty case studies, shipped quarterly."
  constraints: "No gradients, no stock type treatments; the grid does the talking."
  content: "Case studies written by the studio lead, cut to 150 words each."
  pages: "Work, Studio, Journal, Contact."
  integrations: "A commission enquiry form and a mailing-list signup; no CMS."
  deadline: "Launch alongside the next quarterly reel."

colors:
  surface: "#FAFAF8"
  surface-raised: "#FFFFFF"
  ink: "#131313"
  ink-muted: "#55555C"
  border: "#E4E4E2"
  accent: "#D0340E"
  accent-ink: "#FFFFFF"

typography:
  display:
    fontFamily:
      - Space Grotesk
      - system-ui
      - sans-serif
    fontSize: 42px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -1px
  title:
    fontFamily:
      - Space Grotesk
      - system-ui
      - sans-serif
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: -0.25px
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
      - Space Grotesk
      - system-ui
      - sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 1.5px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 40px
  xl: 80px

rounded:
  sm: 0px
  md: 2px
  lg: 4px
  full: 9999px

motion:
  fast:
    duration: 100ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  reveal:
    duration: 220ms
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

Signal is an industry preset, not a blank slate: it exists so a site for this field starts from tokens that already fit it instead of the default purple gradient. `{brief.purpose}`

The preset is judged the same way any build is — success is measured, not felt: Enquiries from the work index reach 10 qualified leads a month by Q3 `{brief.success_criterion}`

Chosen direction: `{brief.chosen_direction}` Every token below serves it; anything that does not is out.

## Colors

An off-white plate, carbon ink, and one vermillion mark used like a stamp on the single most important element per view. The work supplies all other colour. `{brief.industry}`

- **Off-white (`{colors.surface}`):** the page foundation.
- **Plate white (`{colors.surface-raised}`):** cards and raised panels, one step lighter than the surface.
- **Carbon (`{colors.ink}`):** headlines and body text.
- **Graphite (`{colors.ink-muted}`):** captions, metadata, anything that may recede.
- **Crop mark (`{colors.border}`):** hairline rules and field outlines — borders never carry text, so they are not contrast-checked.
- **Vermillion (`{colors.accent}`):** the single accent, for the primary action only.
- **White on vermillion (`{colors.accent-ink}`):** text that sits on the accent.

## Typography

Space Grotesk set tight and large carries the studio voice; Inter handles running text. Corners stay nearly sharp — the layout, not the chrome, makes the statement. The register it serves is `{brief.tone}`.

- **Display (`{typography.display}`):** the page-level headline — set large, left-aligned, used sparingly.
- **Title (`{typography.title}`):** section and card titles.
- **Body (`{typography.body}`):** running text, never below 16px.
- **Meta (`{typography.meta}`):** labels, buttons and metadata — uppercase by convention, with tracking doing the work.

## Layout

A single-column reading flow on mobile; a 12-column grid with a 1200px max width on desktop. Spacing runs on a strict rhythm: `{spacing.xs}` for micro-adjustments, `{spacing.sm}` between a label and its field, `{spacing.md}` inside a group, `{spacing.lg}` between groups, and `{spacing.xl}` between page bands. Tight inside, generous between — never even spacing everywhere.

## Elevation & Depth

Flat. Hierarchy comes from the off-white surface against plate white cards and from type size, not from shadows; `{colors.surface-raised}` is the elevation system. Motion stays out of the layout's way: 100ms for state, 220ms for entrances.

## Shapes

Corners stay consistent: `{rounded.sm}` on controls, `{rounded.md}` on cards, `{rounded.lg}` on large panels, `{rounded.full}` only for circular icon buttons. Never mix rounded and sharp corners in one view.

## Motion & Micro-interaction

Motion communicates state, never decorates. State feedback lands within `{motion.fast}`; surfaces enter with `{motion.reveal}`. Entrances decelerate, nothing loops, and `prefers-reduced-motion` turns both off — the interface must remain fully usable with motion disabled.

## Voice & Content Strategy

Says what was made, for whom, and what it changed — no adjectives doing structural work.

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
