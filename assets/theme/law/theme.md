---
version: alpha
name: "Letterhead — Law / advisory theme"
description: Industry theme preset theme/law — copy this file as the start of a project DESIGN.md and replace every brief answer with the project's own.

# Pack extension notes (see assets/manifest/design-md/template.md): the six
# batch-one brief fields are required and land in their mapped sections below;
# the batch-two execution fields are optional context this preset pre-answers.
# Every token is referenced by a section or component — no orphans — and the
# lint computes WCAG contrast from the hex values in this file.

brief:
  purpose: "Turn quiet authority into signed engagements — the site reads like a well-set letterhead and asks for the consultation once."
  audience: "Partners and practice managers who answer enquiries between court dates."
  industry: "Legal and advisory — professional services where credibility is the product."
  tone: "Measured, precise, unhurried."
  success_criterion: "Consultation-request conversion reaches 12% of unique visits within 90 days of launch."
  chosen_direction: "Letterhead — cream paper, deep navy ink, one burgundy seal."
  scale: "Five pages maintained by office staff, no client accounts."
  constraints: "No stock photography of gavels or handshake clichés."
  content: "Practice areas, fee structure and counsel bios supplied as print-ready drafts."
  pages: "Home, Practice areas, People, Fees, Contact."
  integrations: "A consultation-request form and a document-upload link; no portal."
  deadline: "Live before the start of the legal year in September."

colors:
  surface: "#F5F1E8"
  surface-raised: "#FDFBF6"
  ink: "#1B2432"
  ink-muted: "#5A6069"
  border: "#DAD3C2"
  accent: "#7A2230"
  accent-ink: "#F5F1E8"

typography:
  display:
    fontFamily:
      - Source Serif 4
      - Georgia
      - serif
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: 0px
  title:
    fontFamily:
      - Source Serif 4
      - Georgia
      - serif
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0px
  body:
    fontFamily:
      - Source Sans 3
      - system-ui
      - sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0px
  meta:
    fontFamily:
      - Source Sans 3
      - system-ui
      - sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 1px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px

rounded:
  sm: 2px
  md: 4px
  lg: 8px
  full: 9999px

motion:
  fast:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  reveal:
    duration: 260ms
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

Letterhead is an industry preset, not a blank slate: it exists so a site for this field starts from tokens that already fit it instead of the default purple gradient. `{brief.purpose}`

The preset is judged the same way any build is — success is measured, not felt: Consultation-request conversion reaches 12% of unique visits within 90 days of launch `{brief.success_criterion}`

Chosen direction: `{brief.chosen_direction}` Every token below serves it; anything that does not is out.

## Colors

The palette is borrowed from print: paper tones instead of screen whites, a navy drawn from fountain-pen ink, and a single burgundy used the way a wax seal is — sparingly, and only where authority is wanted. `{brief.industry}`

- **Cream paper (`{colors.surface}`):** the page foundation.
- **Letter sheet (`{colors.surface-raised}`):** cards and raised panels, one step lighter than the surface.
- **Navy ink (`{colors.ink}`):** headlines and body text.
- **Faded ink (`{colors.ink-muted}`):** captions, metadata, anything that may recede.
- **Rule line (`{colors.border}`):** hairline rules and field outlines — borders never carry text, so they are not contrast-checked.
- **Burgundy seal (`{colors.accent}`):** the single accent, for the primary action only.
- **Paper on seal (`{colors.accent-ink}`):** text that sits on the accent.

## Typography

A serif carries the voice; a humanist sans does the work. Practice-area headings read like case captions; body copy is set for long contractual reading. The register it serves is `{brief.tone}`.

- **Display (`{typography.display}`):** the page-level headline — set large, left-aligned, used sparingly.
- **Title (`{typography.title}`):** section and card titles.
- **Body (`{typography.body}`):** running text, never below 16px.
- **Meta (`{typography.meta}`):** labels, buttons and metadata — uppercase by convention, with tracking doing the work.

## Layout

A single-column reading flow on mobile; a 12-column grid with a 1200px max width on desktop. Spacing runs on a strict rhythm: `{spacing.xs}` for micro-adjustments, `{spacing.sm}` between a label and its field, `{spacing.md}` inside a group, `{spacing.lg}` between groups, and `{spacing.xl}` between page bands. Tight inside, generous between — never even spacing everywhere.

## Elevation & Depth

Flat. Hierarchy comes from the cream paper surface against letter sheet cards and from type size, not from shadows; `{colors.surface-raised}` is the elevation system. Motion stays out of the layout's way: 120ms for state, 260ms for entrances.

## Shapes

Corners stay consistent: `{rounded.sm}` on controls, `{rounded.md}` on cards, `{rounded.lg}` on large panels, `{rounded.full}` only for circular icon buttons. Never mix rounded and sharp corners in one view.

## Motion & Micro-interaction

Motion communicates state, never decorates. State feedback lands within `{motion.fast}`; surfaces enter with `{motion.reveal}`. Entrances decelerate, nothing loops, and `prefers-reduced-motion` turns both off — the interface must remain fully usable with motion disabled.

## Voice & Content Strategy

Firm, plain, no exclamation marks — counsel writes to be believed, not liked.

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
