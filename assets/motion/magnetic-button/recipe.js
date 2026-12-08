// motion/magnetic-button — pulls [data-magnetic] toward the pointer while it
// hovers, capped so the button never leaves its own footprint. CSS owns the
// spring easing; this file only writes `transform`. Guards: never binds when
// prefers-reduced-motion: reduce is active or the pointer is coarse. Every
// listener is removable; init() returns a dispose function.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const PULL = 0.25; // fraction of the pointer offset the button follows
const REACH = 12;  // px cap on the pull

function attach(el) {
  let raf = 0;
  const move = (event) => {
    if (reduce.matches || !fine.matches) return;
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy) || 1;
    const scale = Math.min(PULL, REACH / distance);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      el.style.transform = `translate(${(dx * scale).toFixed(1)}px, ${(dy * scale).toFixed(1)}px)`;
    });
  };
  const release = () => {
    cancelAnimationFrame(raf);
    el.style.transform = '';
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', release);
  return () => {
    cancelAnimationFrame(raf);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerleave', release);
  };
}

export function init(root = document) {
  if (reduce.matches || !fine.matches) return () => {};
  const dispose = [...root.querySelectorAll('[data-magnetic]')].map(attach);
  const onChange = () => {
    if (reduce.matches || !fine.matches) dispose.forEach((off) => off());
  };
  reduce.addEventListener('change', onChange);
  fine.addEventListener('change', onChange);
  return () => dispose.forEach((off) => off());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
