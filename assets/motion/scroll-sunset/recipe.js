// motion/scroll-sunset — the sky sets as the user scrolls: scroll progress
// through the section maps to one translate3d on an oversized gradient layer
// (the compositor-friendly equivalent of animating background-position) and
// a small counter-drift on the content for parallax. One rAF-throttled
// scroll handler writes both; CSS owns a 90ms linear smoothing transition.
// Guards: the html[data-scroll-fx] opt-in is only set when
// prefers-reduced-motion: reduce is off — reduced users and failed scripts
// get the static gradient, fully visible, zero durations. Disposable:
// removes listeners and clears both inline transforms.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const SKY_TRAVEL = 140;      // % of the section the sky slides across
const CONTENT_TRAVEL = 56;   // px of parallax drift, centred on 0

function activate() {
  const section = document.querySelector('[data-sunset]');
  const sky = section?.querySelector('.sunset-sky');
  const content = section?.querySelector('.sunset-content');
  if (!section || !sky || !content) return null;
  if (typeof CSS === 'undefined' || !CSS.supports('overflow: clip')) return null;

  document.documentElement.dataset.scrollFx = '';

  let raf = 0;
  const update = () => {
    raf = 0;
    const rect = section.getBoundingClientRect();
    const denom = window.innerHeight + rect.height;
    const progress = denom > 0
      ? Math.min(1, Math.max(0, (window.innerHeight - rect.top) / denom))
      : 0;
    sky.style.transform =
      `translate3d(0, ${(-SKY_TRAVEL * progress).toFixed(2)}%, 0)`;
    content.style.transform =
      `translate3d(0, ${((CONTENT_TRAVEL / 2) * (1 - 2 * progress)).toFixed(1)}px, 0)`;
  };

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onResize = () => { onScroll(); };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    sky.style.transform = '';
    content.style.transform = '';
    delete document.documentElement.dataset.scrollFx;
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
