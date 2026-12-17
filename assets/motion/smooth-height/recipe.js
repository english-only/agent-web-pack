// motion/smooth-height — the only state the panel needs is aria-expanded on
// the trigger; CSS derives everything else from the is-open class written
// here in the same pass. No measurements, no inline heights.

export function init(root = document) {
  const triggers = [...root.querySelectorAll('[data-acc-trigger]')];
  if (triggers.length === 0) return () => {};

  const disposers = triggers.map((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const item = btn.closest('[data-acc-item]');
    const onToggle = () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      item?.classList.toggle('is-open', !open);
      if (panel) panel.hidden = false; // demo markup may ship it hidden
    };
    btn.addEventListener('click', onToggle);
    return () => btn.removeEventListener('click', onToggle);
  });

  return () => disposers.forEach((dispose) => dispose());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
