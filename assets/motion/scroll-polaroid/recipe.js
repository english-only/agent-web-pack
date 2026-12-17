// motion/scroll-polaroid — a deck of stacked polaroid-style cards fans out
// (per-card rotate + translate, staggered 90ms) when the section enters the
// viewport, then settles. The fan is the static, readable state in CSS;
// recipe.js only arms the stacked start and adds .is-in once via
// IntersectionObserver. Guards: the html[data-scroll-fx] opt-in is only set
// when the observer API exists and prefers-reduced-motion: reduce is off —
// reduced users, older browsers and failed scripts see the deck already
// fanned with zero durations. Disposable: disconnect() clears everything.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function activate() {
  if (!('IntersectionObserver' in window)) return null;
  const decks = document.querySelectorAll('[data-polaroid]');
  if (!decks.length) return null;

  document.documentElement.dataset.scrollFx = '';

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.3 });

  decks.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    delete document.documentElement.dataset.scrollFx;
    decks.forEach((el) => el.classList.remove('is-in'));
  };
}

let dispose = null;
if (!reduce.matches) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { dispose = activate(); }, { once: true });
  } else {
    dispose = activate();
  }
}

reduce.addEventListener('change', (event) => {
  if (event.matches) {
    dispose?.();
    dispose = null;
  }
});
