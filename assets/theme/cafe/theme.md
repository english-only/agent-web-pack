---
version: alpha
name: "Chalk & Grain — Café / hospitality theme"
description: Industry theme preset theme/cafe — copy this file as the start of a project DESIGN.md and replace every brief answer with the project's own.

# Pack extension notes (see assets/manifest/design-md/template.md): the six
# batch-one brief fields are required and land in their mapped sections below;
# the batch-two execution fields are optional context this preset pre-answers.
# Every token is referenced by a section or component — no orphans — and the
# lint computes WCAG contrast from the hex values in this file.

brief:
  purpose: "Fill the pastry case and the tables — the site reads like the chalkboard, warm and specific."
  audience: "Regulars who order from memory and newcomers who found the shop on a walk."
  industry: "Speciality coffee and baking — a single-location neighbourhood café."
  tone: "Warm, unhurried, hand-set."
  success_criterion: "Pre-orders reach 60 per week within two months of launch."
  chosen_direction: "Chalk & Grain — oat surfaces, espresso ink, one terracotta accent."
  scale: "One page plus a menu the owner edits herself."
  constraints: "No stock photography; the menu is photographed in-house."
  content: "The owner supplies the menu and roaster notes; opening hours checked monthly."
  pages: "Home, Menu, Visit."
  integrations: "A pre-order link and an opening-hours block; no accounts."
  deadline: "Ready before the spring farmers-market season."

colors:
  surface: "#F7F0E6"
  surface-raised: "#FFFDF8"
  ink: "#3B2A1E"
  ink-muted: "#6E5A48"
  border: "#E3D5C2"
  accent: "#A8492A"
  accent-ink: "#FFFDF8"

typography:
  display:
    fontFamily:
      - Fraunces
      - Georgia
      - serif
    fontSize: 38px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.25px
  title:
    fontFamily:
      - Fraunces
      - Georgia
      - serif
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0px
  body:
    fontFamily:
      - Work Sans
      - system-ui
      - sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0px
  meta:
    fontFamily:
      - Work Sans
      - system-ui
      - sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 1.2px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 56px

rounded:
  sm: 6px
  md: 12px
  lg: 20px
  full: 9999px

motion:
  fast:
    duration: 130ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  reveal:
    duration: 280ms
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

Chalk & Grain is an industry preset, not a blank slate: it exists so a site for this field starts from tokens that already fit it instead of the default purple gradient. `{brief.purpose}`

The preset is judged the same way any build is — success is measured, not felt: Pre-orders reach 60 per week within two months of launch `{brief.success_criterion}`

Chosen direction: `{brief.chosen_direction}` Every token below serves it; anything that does not is out.

## Colors

Nothing on the page is colder than the shop at opening time: oat and crema surfaces, espresso ink, and one terracotta that matches the clay cups behind the counter. `{brief.industry}`

- **Oat (`{colors.surface}`):** the page foundation.
- **Crema (`{colors.surface-raised}`):** cards and raised panels, one step lighter than the surface.
- **Espresso (`{colors.ink}`):** headlines and body text.
- **Roast fade (`{colors.ink-muted}`):** captions, metadata, anything that may recede.
- **Flour line (`{colors.border}`):** hairline rules and field outlines — borders never carry text, so they are not contrast-checked.
- **Terracotta (`{colors.accent}`):** the single accent, for the primary action only.
- **Cream on terracotta (`{colors.accent-ink}`):** text that sits on the accent.

## Typography

Fraunces gives the warmth of a hand-painted sign without becoming a novelty; Work Sans keeps menus and hours readable at a glance. The register it serves is `{brief.tone}`.

- **Display (`{typography.display}`):** the page-level headline — set large, left-aligned, used sparingly.
- **Title (`{typography.title}`):** section and card titles.
- **Body (`{typography.body}`):** running text, never below 16px.
- **Meta (`{typography.meta}`):** labels, buttons and metadata — uppercase by convention, with tracking doing the work.

## Layout

A single-column reading flow on mobile; a 12-column grid with a 1200px max width on desktop. Spacing runs on a strict rhythm: `{spacing.xs}` for micro-adjustments, `{spacing.sm}` between a label and its field, `{spacing.md}` inside a group, `{spacing.lg}` between groups, and `{spacing.xl}` between page bands. Tight inside, generous between — never even spacing everywhere.

## Elevation & Depth

Flat. Hierarchy comes from the oat surface against crema cards and from type size, not from shadows; `{colors.surface-raised}` is the elevation system. Motion stays out of the layout's way: 130ms for state, 280ms for entrances.

## Shapes

Corners stay consistent: `{rounded.sm}` on controls, `{rounded.md}` on cards, `{rounded.lg}` on large panels, `{rounded.full}` only for circular icon buttons. Never mix rounded and sharp corners in one view.

## Motion & Micro-interaction

Motion communicates state, never decorates. State feedback lands within `{motion.fast}`; surfaces enter with `{motion.reveal}`. Entrances decelerate, nothing loops, and `prefers-reduced-motion` turns both off — the interface must remain fully usable with motion disabled.

## Voice & Content Strategy

Written the way the counter staff talk — names the pastry, states the hours, never upsells.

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
