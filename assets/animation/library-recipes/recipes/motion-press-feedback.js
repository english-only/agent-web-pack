/**
 * motion-press-feedback — Motion v15 recipe (vanilla DOM, the `motion` package —
 * not `motion/react`): press and hover gesture feedback plus a scroll-in reveal.
 *
 * Verified against the Motion docs (motion.dev, 2026-12-17):
 *   - `import { animate, press, hover, inView } from 'motion'` — all top-level
 *     exports of the vanilla `motion` package.
 *   - `press(target, (element) => { …; return () => { … } })` — the callback runs
 *     on press; the returned cleanup runs on release (motion.dev/docs/press).
 *   - `hover(target, (element) => { …; return (endEvent) => { … } })` — same
 *     start/return-to-end shape, only fires for real hover-capable pointers.
 *   - `inView(target, (element) => { … }, { amount })` — IntersectionObserver-
 *     based; the callback may also return a leave function (motion.dev/docs/inview).
 *   - Reduced motion: Motion's own accessibility guidance is to branch on
 *     `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and swap
 *     the animated values — keep the opacity change (state), drop the transforms
 *     (movement). There is no vanilla-JS automatic reducedMotion option.
 *
 * Install in the project: `npm i motion` (pinned 15.0.2 in standards/libraries.md).
 *
 * Markup + CSS this expects:
 *
 *   <button data-press data-reveal>…</button>
 *   <section data-reveal>…</section>
 *
 *   html.js [data-reveal] { opacity: 0 }   // hidden ONLY once JS is known to run,
 *                                          // so no-JS users never see empty boxes
 */

import { animate, press, hover, inView } from 'motion';

// Set synchronously, before first paint of any JS-gated hidden state.
document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Press feedback: sink slightly on press, return on release. Skipped under
// reduced motion — the cleanup still restores scale 1, so a stale press can
// never leave an element squashed.
press(
  '[data-press]',
  (element) => {
    if (!reduceMotion) animate(element, { scale: 0.97 });
    return () => animate(element, { scale: 1 });
  }
);

// Hover feedback, same gesture shape. Under reduced motion: no movement —
// hover state is carried by CSS (colour/background) instead.
hover(
  '[data-press]',
  (element) => {
    if (!reduceMotion) animate(element, { scale: 1.03 });
    return () => animate(element, { scale: 1 });
  }
);

// Scroll-in reveal. Runs once when the element enters the viewport (amount:
// 0.3 ≈ a third of it visible). Under reduced motion only the opacity state
// change runs, and it runs fast enough to sit under the 200ms rule.
inView(
  '[data-reveal]',
  (element) => {
    if (reduceMotion) {
      animate(element, { opacity: [0, 1], duration: 0.01 });
      return;
    }
    animate(
      element,
      { opacity: [0, 1], y: [40, 0] },
      { type: 'spring', duration: 0.8, bounce: 0 } // critically damped: no scale-from-0, no bounce
    );
  },
  { amount: 0.3 }
);
