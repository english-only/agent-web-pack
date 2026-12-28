# animation/library-recipes

Three verified recipes for the moments a CSS declaration cannot cover, and the
decision rule for reaching that moment at all.

## The decision rule (check in order)

1. **CSS.** A hover, a fade, a reveal, a marquee, a toggle transition — any job a
   `transition` or `animation` declaration covers — never gets a library.
   `assets/motion/` already ships those patterns measured: 0 KB of JS, no library
   to load, no reduced-motion branch to maintain by hand.
2. **Motion** (`motion`, npm — Motion B.V., MIT). When you need view detection,
   gestures (press/hover as events, not :hover media), spring physics with
   interruptible state, or the React/Vue integration. 1.1 MB unpacked — it must
   justify itself against the 300 KB JS budget in `rulesets/thresholds.json`.
3. **Anime.js** (`animejs`, npm — Julian Garnier, MIT). When you need explicit
   timelines, SVG morphing or motion paths, function-based staggered value
   distribution across many targets, or scope-scoped cleanup for re-rendering
   components. 2.4 MB unpacked.
4. **GSAP.** Only when the user asks for it by name. It is a fine library, but it
   is a request, not a pack default (its licence must be checked at install like
   any other dependency).

One animation library per project — never mix two for the same job
(`standards/libraries.md`). "The hero looks nicer with it" is not a
justification; a measured motion need CSS cannot express is.

## The reduced-motion check (every recipe must pass it)

Load the page with `prefers-reduced-motion: reduce` and confirm: every number,
label and section is fully present and legible, and nothing moves longer than
200 ms (`rulesets/thresholds.json`, `motion.maxSecondsUnderReducedMotion`).
Movement is removed — not made faster. Each recipe branches on the media query
with the library's own mechanism: Anime.js v5 `createScope` `mediaQueries`
(the scope re-runs and exposes `matches.reduceMotion`), Motion by reading
`matchMedia('(prefers-reduced-motion: reduce)')` and dropping transforms while
keeping the opacity state change so content still appears.

## The recipes

- `recipes/anime-scope-counter.js` — a 0→N counter that triggers on scroll
  (raw IntersectionObserver) inside a `createScope` with a named
  `reduceMotion` media query; under reduced motion the final value renders
  directly. API verified against animejs v5 docs (2026-12-17).
- `recipes/motion-press-feedback.js` — `press`/`hover` gesture feedback plus an
  `inView` scroll-in, gated on `matchMedia`; under reduced motion only the
  opacity state change runs. API verified against Motion docs (2026-12-17).

Weight: both libraries are small next to ECharts (60 MB) and large next to a
page. Neither is depended on by this pack — the user's project installs them;
see `LICENSE-NOTICE.md`.
