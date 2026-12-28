---
version: alpha
name: Worked Example
description: A filled DESIGN.md skeleton — copy, rename, and replace every value with the project's own.

# ---------------------------------------------------------------
# Pack extension (SPEC §5 discovery), beyond the upstream alpha spec
# (google-labs-code/design.md @ a99ad14, Apache-2.0). The utilisation
# gate in scripts/design-lint.mjs proves each answer landed somewhere
# real: a `{brief.<field>}` reference in the mapped section. The six
# batch-one fields are required and must be non-empty. A landing line marked
# "(default" does not count — the gate wants the answer actually used.
# The seven batch-two (execution) fields below are optional: a build or
# redesign run fills the ones its questions covered, a repair or a
# fully-defaulted run omits them. They are the landing spots for
# questions/<domain>.json answers on scale, constraints, content, pages,
# integrations, must_keep and deadline.
# ---------------------------------------------------------------
brief:
  purpose: Give independent studios a booking site that fills their calendar without a phone call.
  audience: Studio owners who manage clients from a phone and dread no-shows.
  industry: Wellness and beauty services — appointment-driven local businesses.
  tone: Calm, precise, unhurried.
  success_criterion: Booking completion reaches 55% of landing-page visits within 60 days of launch.
  chosen_direction: Quiet Spa — warm limestone surfaces, one clay-red accent, editorial type.
  # Batch-two execution answers (SPEC §5): each is written by the discovery
  # question that set it and is optional — present when asked, absent when the
  # route or the run's mode never asked.
  scale: Five pages, updated by one non-technical editor, no accounts.
  constraints: Launch before the summer season; no stock photography of treatments.
  content: Owner supplies the photos and service list; drafts of the rest go to her for approval.
  pages: Home, Services, About, Booking, Contact.
  integrations: A booking widget and a payment link; no CMS, no accounts.
  must_keep: The existing logo colours and the "booked in 60 seconds" promise on the home page.
  deadline: Soft launch six weeks out, live before the June rush.

# Tokens are the normative values; the prose explains how to apply them.
# Rules the lint enforces on this front matter:
#   - colors are 6-digit hex (#RRGGBB) — converted to DTCG srgb and validated
#     against schemas/dtcg-2025.10.schema.json;
#   - dimensions are px or rem only (em is not DTCG-convertible at the pack's
#     scale); spacing may also be a unitless count (e.g. grid columns);
#   - every motion token needs duration, delay and timingFunction (a DTCG
#     transition needs all three);
#   - exactly ONE color token named `accent` (accent-ink, accent-soft and
#     friends are dependants, not extra accents);
#   - every token declared must be referenced by a section or component, and
#     every `{token}` reference must be declared — no orphans, no broken refs.
colors:
  ink: "#1A1C1E"
  ink-muted: "#5C6370"
  surface: "#F7F5F2"
  accent: "#B8422E"
  accent-ink: "#FFFFFF"

typography:
  headline-lg:
    fontFamily: Public Sans
    fontSize: 39px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: 0px
  body-md:
    fontFamily:
      - Inter
      - system-ui
      - sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0px
  label-caps:
    fontFamily: Space Grotesk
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
  sm: 4px
  md: 8px
  lg: 16px
  full: 9999px

motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)

components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.sm}"
    padding: 12px
    typography: "{typography.label-caps}"
  link-inline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.accent}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "{spacing.lg}"
  caption:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
---

## Overview

<!-- The positioning line lands the purpose answer; the measurable line lands
     success_criterion (it must contain a number); the direction line lands
     chosen_direction. Replace the comments with real content. -->

Booking without the phone tag. `{brief.purpose}` The interface stays out of the
way: warm limestone surfaces, one clay-red accent reserved for the primary
action, and type that reads like a well-set price list.

Success is measured, not felt: booking completion at 55% of landing visits
within 60 days. `{brief.success_criterion}`

Chosen direction: Quiet Spa — every token below serves it, and anything that
does not is out. `{brief.chosen_direction}`

## Colors

The palette is two neutrals and one accent; the accent drives interaction and
nothing else.

- **Ink (`{colors.ink}`):** deep warm ink for headlines and body text.
- **Muted ink (`{colors.ink-muted}`):** captions, metadata, and anything that
  may recede.
- **Surface (`{colors.surface}`):** warm limestone foundation, softer than
  white — the wellness register without going clinical. `{brief.industry}`
- **Accent (`{colors.accent}`):** "Clay Red", the sole driver for interaction —
  exactly one accent per the pack's contract.
- **Accent ink (`{colors.accent-ink}`):** text that sits on the accent.

## Typography

Two families, three levels. Headlines carry the calm authority; body copy is
set for long-form readability; labels are strictly uppercase for scanability.

- **Headlines (`{typography.headline-lg}`):** Public Sans SemiBold, set large
  and left-aligned.
- **Body (`{typography.body-md}`):** Inter Regular at 16px with generous line
  height — unhurried, like the rest of the system. `{brief.tone}`
- **Labels (`{typography.label-caps}`):** Space Grotesk uppercase with 1px
  tracking, used for buttons and metadata only.

## Layout

<!-- Optional section. Describe the grid, then reference the spacing tokens so
     none of them orphan. -->

A single-column reading flow on mobile; a 12-column grid with a 1200px max
width on desktop. Spacing runs on a strict rhythm: `{spacing.xs}` for
micro-adjustments, `{spacing.sm}` between a label and its field,
`{spacing.md}` inside a group, `{spacing.lg}` between groups, and
`{spacing.xl}` between page bands. Tight inside, generous between — never
even spacing everywhere.

## Elevation & Depth

Flat. Hierarchy comes from the limestone surface against white cards and from
type size, not from shadows. Elevation tokens are intentionally absent; the
`omitted` key may declare them with a reason.

## Shapes

Corners stay small and consistent. `{rounded.sm}` on controls,
`{rounded.md}` on cards, `{rounded.lg}` on large panels, `{rounded.full}`
only for circular icon buttons. Never mix rounded and sharp corners in one
view.

## Motion & Micro-interaction

Motion states changes, never decorates. State feedback lands within
`{motion.state-change}`; surfaces enter with `{motion.surface-enter}` and
leave faster with `{motion.surface-exit}`. Entrances decelerate, exits
accelerate, nothing loops, and `prefers-reduced-motion` turns all of it off.

## Voice & Content Strategy

- **Tone of voice:** calm, precise, unhurried — written for a studio owner
  between clients, not for a design audience. `{brief.audience}`
- **Capitalization:** sentence case everywhere, including buttons.
- **Button labels:** verb phrases naming the outcome ("Book appointment"),
  never "Submit" or "OK".
- **Empty and error states:** say what belongs in the list and offer the
  single next action.

## Components

- **button-primary** — the only component allowed to wear
  `{colors.accent}`; one per view.
- **link-inline** — inline links use the accent on surface.
- **card** — the workhorse container.
- **caption** — muted metadata.

## Do's and Don'ts

- Do use the accent for the single most important action per screen.
- Don't introduce a second accent colour; `{colors.accent-ink}` exists only
  to sit on the accent.
- Do maintain WCAG AA contrast (4.5:1) on every text/background pair — the
  lint computes it from this file's hex values.
- Don't set body text below 16px or space components by eye instead of the
  spacing scale.
