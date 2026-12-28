// motion/scroll-pour — reveals [data-pour="1".."7"] elements with a downward
// "pour" (translateY + clip-path inset) as their section scrolls into view,
// staggered by the element's data-pour order. IntersectionObserver watches
// the unclipped [data-pour-group] containers — a self-clipped element
// reports zero intersection, so the clip-path lives on the children and the
// observed group never clips — and adds .is-in once per group, then
// unobserves. Guards: the html[data-scroll-fx] opt-in is only set when the
// observer API exists and prefers-reduced-motion: reduce is off, so reduced
// users, older browsers and failed scripts keep the fully visible static
// page. Transitions arm two frames after opt-in (data-fx-ready), never
// mid-flash. Disposable: disconnect() clears everything.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function activate() {
  if (!('IntersectionObserver' in window)) return null;
  const groups = document.querySelectorAll('[data-pour-group]');
  if (!groups.length) return null;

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
  }, { threshold: 0.2 });

  groups.forEach((group) => io.observe(group));
  return () => {
    io.disconnect();
    delete document.documentElement.dataset.scrollFx;
    delete document.documentElement.dataset.fxReady;
    groups.forEach((group) => group.classList.remove('is-in'));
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
