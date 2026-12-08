---
version: alpha
name: Free landing template
description: A free, readable landing page for the Blue Star template — honest about what it is.

brief:
  purpose: Give developers a free, production-shaped landing page they can read and adapt.
  audience: Front-end developers and designers choosing a starting point.
  industry: Developer tooling and open-source templates.
  tone: Precise and editorial, not promotional.
  success_criterion: 5 seconds is enough for a visitor to tell what the file is and how to use it.
  chosen_direction: Editorial-technical — warm paper surfaces, a serif display face, one blue accent.
  scale: Single page, seven sections, no build step required to read it.
  constraints: No invented clients, testimonials, metrics or team members.
  content: Only claims that are true of the file itself.
  pages: One page — intro, how it works, what you get, projects, use it, contact.
  integrations: None. Static HTML with a Tailwind build.
  must_keep: The MIT licence and the original author credit.
  deadline: Not applicable.

colors:
  surface: "#FAF7F2"
  surface-raised: "#FFFFFF"
  ink: "#16130F"
  ink-muted: "#5A5348"
  border: "#E3DDD2"
  accent: "#1D4ED8"
  accent-ink: "#FFFFFF"

typography:
  display:
    fontFamily: "Iowan Old Style"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -1px
  title:
    fontFamily: "Iowan Old Style"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.5px
  body:
    fontFamily:
      - system-ui
      - sans-serif
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0px
  meta:
    fontFamily: "SFMono-Regular"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 1px

spacing:
  xs: 8px
  sm: 12px
  md: 20px
  lg: 32px
  xl: 56px

rounded:
  sm: 2px
  md: 4px

motion:
  fast:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 0.46, 0.45, 0.94)
  reveal:
    duration: 520ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)

components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.md}"
    padding: 14px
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
    typography: "{typography.meta}"
  section-rule:
    backgroundColor: "{colors.border}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  card-wide:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "{spacing.xl}"
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  headline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
  section-title:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "{spacing.xs}"
  paragraph:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  state-change:
    duration: "{motion.fast}"
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  surface-enter:
    duration: "{motion.reveal}"
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
---

## Overview

A free landing page template, readable as a working example of structure, type and spacing.
`{brief.purpose}`

A visitor should know within 5 seconds what the file is and what to do with it — `{brief.success_criterion}`

Direction: editorial-technical — warm paper, a serif display face, one blue accent.
`{brief.chosen_direction}`

## Colors

Warm paper rather than white so screenshots do not glow; deep ink that reads as printed. One
accent, used only on the primary action and inline links. The audience is technical, so the palette
stays low-chroma and typography carries the identity. `{brief.industry}`

## Typography

A serif display against a system sans body: the contrast is in construction, not decoration.
`{brief.tone}` The serif reads editorial, the sans keeps it practical.

## Layout

One column, 68 characters for prose, with full-bleed bands for section breaks. Two spacing tiers
throughout: tight inside a group, generous between.

## Elevation & Depth

None. Borders and background steps, not shadows — shadows are a default-card tell.

## Shapes

2px on inputs, 4px on cards. Square-ish, because editorial.

## Motion & Micro-interaction

One reveal per section, honouring `prefers-reduced-motion`. No parallax, no scroll hijacking.

## Voice & Content Strategy

Direct and technical. No claims we cannot support, no exclamation marks.
`{brief.audience}` are choosing a starting point, so the copy answers what this is, what it costs and
what to do next.

## Components

- button-primary — accent background, surface text, contrast 8.1:1
- button-secondary — border, ink text, contrast 15.9:1
- card — raised surface, hairline border
- meta — monospace, uppercase, muted ink

## Do's and Don'ts

Do keep the claim honest. Don't add a testimonial unless a real person said it. Do keep one accent.
