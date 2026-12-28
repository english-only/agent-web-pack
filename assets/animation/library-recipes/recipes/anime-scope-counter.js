/**
 * anime-scope-counter — Anime.js v5 recipe: a scroll-triggered 0→N counter that
 * is scoped, reduced-motion aware, and cleaned up with the scope.
 *
 * Verified against the Anime.js v5 docs (animejs.com/documentation, 2026-12-17):
 *   - `import { animate, createScope, stagger } from 'animejs'` — all top-level v5 exports.
 *   - `createScope({ mediaQueries: { name: '(query)' } }).add(self => …)` — media
 *     queries take NAMED keys; their boolean states arrive on `self.matches` and
 *     the `.add()` callback re-runs when one flips. The docs name the key
 *     `reduceMotion` with the query `'(prefers-reduced-motion)'`.
 *   - `animate(target, { value: N, ease, onUpdate })` — plain JS objects are
 *     first-class targets; `onUpdate` fires each frame with the animation.
 *   - `stagger(ms)` builds function-based delays across multiple targets.
 *
 * Install in the project: `npm i animejs` (pinned 5.0.1 in standards/libraries.md).
 * The stats markup this expects:
 *
 *   <p class="stat"><span data-count-to="38" data-count-suffix="%">38%</span>…</p>
 *
 * The markup ships the FINAL value as its text content, so the page is complete
 * with JS off or before the counter runs.
 */

import { animate, createScope, stagger } from 'animejs';

createScope({
  mediaQueries: {
    reduceMotion: '(prefers-reduced-motion)',
  },
}).add((self) => {
  const { reduceMotion } = self.matches;
  const counters = [...document.querySelectorAll('[data-count-to]')];

  const render = (el, value) => {
    el.textContent = Math.round(value).toLocaleString() + (el.dataset.countSuffix ?? '');
  };

  const runCounter = (el) => {
    const target = Number(el.dataset.countTo);

    // Reduced motion: the number simply appears. No count-up, no stagger, no
    // 200ms rule to argue with — the final state is one assignment away.
    if (reduceMotion) {
      render(el, target);
      return;
    }

    const state = { value: 0 };
    animate(state, {
      value: target,
      duration: 1200,
      ease: 'out(3)', // ease-out on every entrance; never scale or count from a hidden start
      onUpdate: () => render(el, state.value),
    });
  };

  // The rise+fade on the stat blocks itself is skipped entirely under reduced
  // motion — the blocks just sit at their final position.
  if (!reduceMotion) {
    animate(counters, {
      opacity: [0, 1],
      y: [16, 0],
      duration: 480,
      ease: 'out(3)',
      delay: stagger(60),
    });
  }

  // Scroll trigger stays raw IntersectionObserver: the trigger is not the
  // animation, and a hand-rolled observer avoids animating counters the user
  // never scrolls to.
  const seen = new WeakSet();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || seen.has(entry.target)) continue;
        seen.add(entry.target);
        io.unobserve(entry.target);
        runCounter(entry.target);
      }
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => io.observe(el));
});
