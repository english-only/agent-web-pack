# a11y/layouts

Four copy-paste layout patterns for the structural accessibility failures automated checkers
rarely catch: no skip link, errors that don't reach keyboard or screen-reader users, focus
that never enters (or never leaves) a dialog, and a nav built on the wrong element.

- `skip-link.html` — first-focusable skip link + `<main id="main">` (WCAG 2.4.1)
- `error-summary.html` — GOV.UK-style summary that announces, lists, links and focuses (3.3.1)
- `focus-trap.html` — native `<dialog>` + `showModal()`: trap, Escape, inert background, restore (2.4.3, 2.1.1)
- `nav-menu.html` — disclosure button with `aria-expanded`/`aria-controls`, Escape to close (2.1.1, 4.1.2)
- `demo.html` — one styled page wiring all four; passes `html-validate` and `scripts/measure.mjs`

Each pattern file is a standalone HTML document: markup + minimal CSS/JS inside, usage rules in
an HTML comment at the top. Criteria covered: 2.4.1, 2.4.3, 2.4.7, 3.3.1, 2.1.1, 4.1.2 (WCAG 2.2 AA).
Verified: `inert` and `<dialog>` are Baseline Widely available per MDN (Dec 2026).
Adapted with attribution from GOV.UK Frontend (MIT) and USWDS (public domain); no upstream code
redistributed — see `LICENSE-NOTICE.md`. Run `node scripts/test-a11y-patterns.mjs`.
