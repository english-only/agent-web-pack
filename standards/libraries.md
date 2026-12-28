# Libraries

Rules only. The recommendations in the table are the pack's defaults; the project installs.

---

## The rule

**Policy.** A library is a dependency the project carries, not an asset the pack ships. The pack
recommends; the project installs. One library per job — two libraries solving the same job means
one was picked by accident, and the bundle pays for both.

The pack never vendors a runtime library. Vendoring is for skills, notices, schemas and small
data that must travel with the pack (`THIRD-PARTY.md`); anything with an npm package belongs in
the project's `package.json`, installed by the project, where its licence, its version and its
update path stay the project's own.

## Decision table

Pick in order. Verify the licence at the source repository at install time (SPEC §8) — the
licence column records what was verified at the date noted in `THIRD-PARTY.md`, not a standing
guarantee.

| Job | Pick, in order | When not to | Weight | Licence (verified 2026-12-09 unless noted) |
|---|---|---|---|---|
| Animation | CSS first → **Motion** (`motion` 15.0.2) → **Anime.js** (`animejs` 5.0.1) → GSAP only if the user asks for it | Don't install any of these for a fade or a hover — CSS does it, and `standards/visual.md` + `assets/motion/` cover the patterns | Motion 1.1MB unpacked; Anime.js 2.4MB | Motion MIT (Motion B.V.); Anime.js MIT (Julian Garnier); GSAP — verify at install, it is user-requested |
| Component sets | **shadcn registry** (copy-in) → **Kokonut UI** (shadcn registry, 133 components) → **Watermelon UI** (516 components, 131 animated, 189 blocks) | Don't mix two sets in one project — they each carry a styling system, and both end up in the bundle | Copy-in or registry; the bundle pays only for what is actually used | All MIT (Kokonut: kokonutUI; Watermelon: Watermelon Platform Contributors) |
| Charts | **Apache ECharts** (`echarts` 6.1.0), targeted imports only | Don't install it for two sparklines or one bar chart — draw inline SVG instead | **60MB unpacked** — full-import projects carry the whole library for the charts they render | Apache-2.0 (Apache Software Foundation) |
| Icons | **Lucide**, imported per icon | Don't install a second icon set alongside it | Tree-shaken; the page pays per icon used | MIT — verify at install |
| Dates | Native `Intl` first → `date-fns` when the job outgrows the platform | Don't install a date library to format one timestamp | `date-fns` is tree-shakeable; import per function | Verify at install |
| Forms | **zod** for validation, **react-hook-form** for state | Don't add a second validator alongside zod, or a second form-state library alongside RHF | Both tree-shakeable | Verify at install |
| State | URL state first → the framework's server state → a small client store (Zustand class) only when prop-drilling demonstrably hurts | Don't install a global store for state one component tree owns | A store library is a few KB; the cost is the code pattern, not the bundle | Verify at install |
| i18n | Native `Intl` first → `i18next` when real translation files and pluralisation rules exist | Don't install i18n tooling for a single-locale site with a locale hardcoded once | Tree-shakeable core | Verify at install |

GSAP is named as last resort for a reason: it is a fine library, but it is a user request, not a
pack default, and its licence must be checked at install like any other dependency.

## React Bits

**Policy.** React Bits (DavidHDev/react-bits, MIT + Commons Clause v1.0, "Copyright (c) 2026
David Haz", copy-paste distribution — no npm package) may be installed into the user's product,
including commercial products. It may **not** be vendored into this pack, and it may **not** be
reimplemented here as a "ported version".

This is not caution — it is what the licence says. The Commons Clause forbids selling,
sublicensing or redistributing the components "alone, in a bundle, or as a ported version", and a
close reimplementation in the pack is a ported version with the serial numbers filed off. The pack
ships its own primitives (`assets/`) and recommends; it does not carry React Bits code.

What the agent does instead:

1. Install the wanted components from the React Bits registry directly into the user's project —
   that is the distribution model the licence is built for, and it is allowed with notice.
2. Or use the pack's own primitives, which are unencumbered and already measured.

Either way, the Commons Clause notice travels with the installed components in the project.

## Weight discipline

The numbers, verified against the npm packages:

- **ECharts: 60MB unpacked.** A targeted import ships the chart types actually used; a
  full import ships all of them. Targeted imports are mandatory, not a suggestion.
- **Anime.js: 2.4MB.** **Motion: 1.1MB.** Both are small relative to ECharts and large relative
  to a page.

**Policy.** A 1.1MB animation library on a marketing page must justify itself against the pack's
300KB JavaScript budget (`rulesets/thresholds.json`, `performance.jsKb`). "The hero looks nicer
with it" is not a justification; a measured motion need that CSS cannot express is. If a library
is worth it for one route, split it to that route — do not pay for it on every page.

The 300KB budget is pack policy, not a citable standard — see the citable-vs-craft note below.
The honest phrasing when citing it is "the pack's budget", never "the standard says".

## What to check after adding a library

1. **Bundle delta** — measure the route before and after (`scripts/perf.mjs`). A library that
   pushes a route over the JS budget needs a targeted import, a route split, or a different
   answer.
2. **Tree-shaking / targeted imports** — check the import actually tree-shakes. ECharts full
   imports and icon barrel files are the two common ways a small need becomes a large bundle.
3. **Licence notice present** — the licence recorded in `THIRD-PARTY.md` matches the licence file
   in the installed package, and any attribution the licence requires exists.
4. **No duplicate library for the same job** — one animation library, one validator, one chart
   library. The second one is removed, not left as "also present".

## Citable vs craft

Consistent with `standards/task-types.md`: the Core Web Vitals thresholds and the page-weight
medians stay the only citable numbers here; the library choices, the one-per-job rule and the
300KB JS budget are the pack's policy and are labelled as such when cited. Library versions and
licence facts are neither — they are verified facts with a verification date, and they expire:
re-verify at install, and record the result in `THIRD-PARTY.md`.
