# font/pairings

Eight OFL-1.1 type pairings, one per mood, in `pairings.json` — each names a display face and a body face, why they work together, when they do not, and a two-ratio scale. Pick by `mood` and `worksFor`; never pair from memory.

Routine:

1. Read `pairings.json`, choose one pairing, and read its `notes` before committing — the "when not" line is the one that saves the task.
2. Load the two families from Google Fonts: `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Family+One&family=Family+Two&display=swap">` — or self-host from Fontsource (`https://fontsource.org/fonts/<family-in-kebab-case>`) when the site should not depend on a third-party stylesheet.
3. Set the display face on headings only, at 24px and up; the body face takes prose, forms and UI. Build the type scale from `scaleRatios` (3–5 sizes).
4. Always write the fallback stack: `"Family One", Georgia, serif` for the display face, `"Family Two", system-ui, sans-serif` for the body face.

Licence: every family named here is SIL Open Font Licence 1.1, verified against Google Fonts on 2026-12-17. This asset names faces; it ships none (see `LICENSE-NOTICE.md`). Verify: `node scripts/check-fonts.mjs`; demo: `node scripts/measure.mjs assets/font/pairings/demo.html`.
