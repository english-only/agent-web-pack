// buttons/loading-state — owns the send cycle: click → busy (disabled,
// aria-busy, spinner + "Sending…") → done (check + "Sent", announced through a
// visually-hidden role="status" region) → idle again after 2s. CSS owns every
// visual state; this file only swaps data-state, the label and the disabled
// attribute. Timers are per-element and cleared on dispose.

const BUSY_MS = 1200; // simulated send — replace with the real request
const DONE_MS = 2000; // how long the success state holds before reset

function attach(el) {
  if (el.dataset.busyBound) return () => {};
  el.dataset.busyBound = 'true';
  el.dataset.state = el.dataset.state || 'idle';
  el.dataset.busyBound = 'true';

  const text = el.querySelector('.btn-busy__text');
  const liveId = el.getAttribute('aria-describedby');
  const live = liveId ? document.getElementById(liveId) : null;
  const idleLabel = text.textContent;
  const busyLabel = el.dataset.busyLabel || 'Sending…';
  const doneLabel = el.dataset.doneLabel || 'Sent';
  let timers = [];

  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const setState = (state, label, disabled, busy) => {
    el.dataset.state = state;
    text.textContent = label;
    el.disabled = disabled;
    if (busy) {
      el.setAttribute('aria-busy', 'true');
    } else {
      el.removeAttribute('aria-busy');
    }
  };

  const onClick = () => {
    if (el.dataset.state !== 'idle') return;
    clear();
    setState('busy', busyLabel, true, true);
    timers.push(
      setTimeout(() => {
        setState('done', doneLabel, false, false);
        if (live) live.textContent = doneLabel;
        timers.push(
          setTimeout(() => {
            setState('idle', idleLabel, false, false);
            if (live) live.textContent = '';
          }, DONE_MS),
        );
      }, BUSY_MS),
    );
  };

  el.addEventListener('click', onClick);
  return () => {
    clear();
    el.removeEventListener('click', onClick);
    delete el.dataset.busyBound;
  };
}

export function init(root = document) {
  const dispose = [...root.querySelectorAll('[data-btn-busy]')].map(attach);
  return () => dispose.forEach((off) => off());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
