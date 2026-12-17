// motion/scroll-pond-reveal — expands a radial clip-path circle from the
// centre of [data-pond] as the section enters the viewport, like a stone
// dropped in a pond; a one-shot ripple ring plays on the ::after
// pseudo-element as the water opens. IntersectionObserver adds .is-in once,
// then unobserves. Guards: the html[data-scroll-fx] opt-in is only set when
// the observer API exists and prefers-reduced-motion: reduce is off, so
// reduced users, older browsers and failed scripts keep the section fully
// visible. Transitions arm two frames after opt-in (data-fx-ready) so the
// opt-in itself never flashes. Disposable: disconnect() clears everything.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function activate() {
  if (!('IntersectionObserver' in window)) return null;
  // The clip-path lives on the panel, never on the observed section — a
  // self-clipped element reports zero intersection, so [data-pond] is the
  // unclipped wrapper and .pond-panel is what the water opens on.
  const sections = document.querySelectorAll('[data-pond]');
  if (!sections.length) return null;

  document.documentElement.dataset.scrollFx = '';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.documentElement.dataset.fxReady = '';
    });
  });

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.3 });

  sections.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    delete document.documentElement.dataset.scrollFx;
    delete document.documentElement.dataset.fxReady;
    sections.forEach((el) => el.classList.remove('is-in'));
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
