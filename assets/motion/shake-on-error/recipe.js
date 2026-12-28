// motion/shake-on-error — validates on submit, then points at the field:
// message revealed, border turned, field focused, and (only when the user has
// no reduced-motion preference) the shake class added for one run. Re-adding
// the class is guarded so consecutive failed submits each get a full shake.

export function init(root = document) {
  const form = root.querySelector('[data-validate]');
  if (!form) return () => {};
  const input = form.querySelector('input');
  const message = root.querySelector('[role="alert"]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const setError = (on) => {
    if (!input) return;
    if (on) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
    if (message) message.hidden = !on;
    if (on && !reduce.matches) {
      input.classList.remove('is-shaking'); // restart a running shake
      void input.offsetWidth;               // flush the style change
      input.classList.add('is-shaking');
    }
  };

  input?.addEventListener('animationend', () => input.classList.remove('is-shaking'));
  input?.addEventListener('input', () => setError(false));

  const onSubmit = (event) => {
    event.preventDefault(); // demo: nothing to submit to
    if (!input || input.value.trim() === '') {
      setError(true);
      input?.focus();
    } else {
      setError(false);
    }
  };
  form.addEventListener('submit', onSubmit);
  return () => form.removeEventListener('submit', onSubmit);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
