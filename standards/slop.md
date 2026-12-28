# Slop — the structural tells of an AI-generated page

Compiled from the public design-criticism corpus (compiled 2026-12-17 from four
widely-shared lists plus two overlapping ones; sources credited at the bottom).
The pack's own anti-slop rules in `standards/visual.md` and `assets/motion/`
predate this; this file adds the tells the corpus names that the pack had not
 yet made checkable, and the checker that enforces the structural ones.

## The checkable tells

`scripts/check-slop.mjs <file|dir>` scans for these. Three or more on one page
is template-grade:

**Colour** — multi-stop hex gradients, five or more hue families on one page,
purple accents on near-black, neon accents on near-black, everything pastel,
pure white background.

**Structure** — three cards in a row, a tiered pricing block, a bento grid, a
terminal-window hero, checkmark bullets.

**Chrome** — liquid glass (backdrop-filter everywhere), dot-grid backgrounds,
radial orbs, soft corner radius ≥20px, five or more box shadows.

**Copy** — em dashes in body copy, sparkle icons, emoji in headings.

**Trust** — no terms link and no privacy link on a page with a nav.

## The craft tells (not checkable, listed so nothing is missed)

These the checker cannot see; the design score and a human review carry them:

- No real product demos — screenshots of the actual product, not abstract UI.
- Inter / Geist / Space Grotesk as the whole identity — the pack ships font
  pairings instead; one of these as the *body* face is fine, as the whole
  identity it is a tell.
- Hover animations on everything — needs a live cursor.
- No skeleton loaders — the state kit covers the fix.
- "Hover animations" as a category — animated arrows and lift-on-hover on
  every card at once.

## The thresholds

Three tells on one page is template-grade. One or two is a page with
personality quirks — fix what fits the design, keep what is the brand. The
number is ours, not an industry standard.

## Sources

Compiled from the public lists: "30 reasons your site looks vibecoded"
(aj.on.ai), "10 website effects AI won't build unless you ask"
(buildwithbyron; yashtalks.ai ×2), "10 niche animation hacks in under 50
seconds" and "17 design polish tips to give Claude before you publish"
(charles.unemployed), "11 buttons that don't feel like AI slop" (kopp). The
lists overlap heavily; the union is what this file carries, with the
checker implementing the structural subset. Cited as the source of the
*checklist*, not as endorsement of every item — several tells ("em dashes")
are contested, and the pack keeps the contested ones listed without failing a
page on them alone.
