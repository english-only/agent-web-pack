// motion/instant-theme-switch — flips one attribute on <html>; the colours
// are derived from custom properties and repaint in a single frame with no
// transition anywhere. The initial theme follows prefers-color-scheme (set
// pre-paint by an inline script in demo.html, not here — this runs late).
// aria-pressed carries the state; the visible label names the theme you will
// get by pressing, so it never disagrees with aria-pressed.

export function init(root = document) {
  const toggle = root.querySelector('[data-theme-toggle]');
  if (!toggle) return () => {};

  const onToggle = () => {
    const isDark = root.documentElement.dataset.theme === 'dark';
    const next = isDark ? 'light' : 'dark';
    root.documentElement.dataset.theme = next;
    toggle.setAttribute('aria-pressed', String(next === 'dark'));
    toggle.textContent = next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  };

  toggle.addEventListener('click', onToggle);
  return () => toggle.removeEventListener('click', onToggle);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
