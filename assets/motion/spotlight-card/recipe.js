// motion/spotlight-card — tracks the pointer across [data-spotlight] into the
// --spot-x / --spot-y custom properties the CSS reads. All easing is CSS; no
// transitions are created here. Guards: never binds when
// prefers-reduced-motion: reduce is active or the pointer is coarse. Every
// listener is removable; init() returns a dispose function.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

function attach(el) {
  const move = (event) => {
    if (reduce.matches || !fine.matches) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${(event.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--spot-y', `${(event.clientY - rect.top).toFixed(1)}px`);
  };
  el.addEventListener('pointermove', move);
  return () => el.removeEventListener('pointermove', move);
}

export function init(root = document) {
  if (reduce.matches || !fine.matches) return () => {};
  const dispose = [...root.querySelectorAll('[data-spotlight]')].map(attach);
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
