// motion/spring-return — changes a stat's value and lets it settle: the new
// value is scaled up 12% instantly (transition suppressed for that one
// frame), then the inline override clears and the stylesheet's spring
// transition carries it home, overshooting past rest scale once. Reduced
// motion: the stylesheet declares no transition, so the value simply flips.

const MIN = 900;
const MAX = 9000;

export function init(root = document) {
  const value = root.querySelector('[data-spring]');
  const trigger = root.querySelector('[data-spring-trigger]');
  if (!value || !trigger) return () => {};

  let seed = 4200;

  const onRoll = () => {
    seed = MIN + Math.floor(Math.random() * (MAX - MIN));
    value.textContent = seed.toLocaleString('en-GB');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      value.style.transition = 'none';
      value.style.transform = `scale(var(--spring-overshoot, 1.12))`;
      void value.offsetWidth; // flush so the up-scale is not interpolated
      value.style.transition = ''; // hand back to the stylesheet's spring
      value.style.transform = '';
    }
  };

  trigger.addEventListener('click', onRoll);
  return () => trigger.removeEventListener('click', onRoll);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
