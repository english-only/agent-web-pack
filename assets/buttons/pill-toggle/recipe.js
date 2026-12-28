// buttons/pill-toggle — flips aria-pressed on click. CSS owns every visual
// state change; this file only maintains the attribute. No motion here, so no
// reduced-motion or pointer guards are needed: the toggle works for everyone.

function attach(el) {
  if (el.dataset.pillBound) return () => {};
  el.dataset.pillBound = 'true';
  const onClick = () => {
    el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  };
  el.addEventListener('click', onClick);
  return () => {
    el.removeEventListener('click', onClick);
    delete el.dataset.pillBound;
  };
}

export function init(root = document) {
  const dispose = [...root.querySelectorAll('[data-pill-toggle]')].map(attach);
  return () => dispose.forEach((off) => off());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
