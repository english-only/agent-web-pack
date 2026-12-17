// motion/scroll-photo-trail — pins a horizontal strip of photographs in the
// viewport while vertical scroll drives the strip sideways. The section is
// 240vh tall; its sticky stage holds one viewport; the user's scroll
// progress through the section maps 1:1 to the track's translate3d, written
// rAF-throttled with a 90ms linear transition for smoothing. Guards: the
// html[data-scroll-fx] opt-in (sticky stage, nowrap track, clip window) is
// only set when prefers-reduced-motion: reduce is off — reduced users and
// failed scripts get the strip as a normal wrapped grid, every image
// visible. Disposable: removes listeners, clears the inline transform.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function activate() {
  const section = document.querySelector('[data-photo-trail]');
  const track = section?.querySelector('.photo-trail-track');
  const stage = section?.querySelector('.photo-trail-stage');
  const window_ = section?.querySelector('.photo-trail-window');
  if (!section || !track || !stage || !window_) return null;
  if (typeof CSS === 'undefined' || !CSS.supports('overflow: clip')) return null;

  document.documentElement.dataset.scrollFx = '';

  let maxShift = 0;
  const measure = () => {
    maxShift = Math.max(0, track.scrollWidth - window_.clientWidth);
  };

  let raf = 0;
  const update = () => {
    raf = 0;
    const rect = section.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    track.style.transform = `translate3d(${(-maxShift * progress).toFixed(1)}px, 0, 0)`;
  };

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onResize = () => { measure(); onScroll(); };

  measure();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    track.style.transform = '';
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
