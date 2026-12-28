# section/hero

The opening band: kicker, one display headline, one lead sentence, one
primary action plus an optional ghost secondary. Pure HTML plus
`sections.css`; fill the `{{slots}}`, unique ids per page.

Use when a page starts and needs one action above the fold. Never twice on
a page, never mid-page (use `section/cta`), never with forms or columns.
In a real page, demote the heading one level (h2) and keep the class.

A11y: `<section aria-labelledby>` names the band; kicker/lead are 12/16px
at ≥4.5:1; buttons are ≥44px targets with visible focus; no motion ships.
