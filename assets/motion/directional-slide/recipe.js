// motion/directional-slide — toggles the panel named by aria-controls, keeps
// aria-expanded in step, moves focus into the panel on open and back to the
// trigger on close, and closes on Escape or a click outside. CSS owns all
// movement; this script only writes state.

export function init(root = document) {
  const triggers = [...root.querySelectorAll('[data-slide-trigger]')];
  if (triggers.length === 0) return () => {};

  const panelFor = (btn) => document.getElementById(btn.getAttribute('aria-controls'));
  const setOpen = (btn, open) => {
    btn.setAttribute('aria-expanded', String(open));
    panelFor(btn)?.classList.toggle('is-open', open);
  };
  const closeAll = (except) => {
    for (const btn of triggers) {
      if (btn !== except) setOpen(btn, false);
    }
  };

  const disposers = triggers.map((btn) => {
    const panel = panelFor(btn);
    const onTrigger = () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(btn);
      setOpen(btn, !open);
      if (!open) panel?.querySelector('button, a, input')?.focus();
    };
    const onPanelKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(btn, false);
        btn.focus();
      }
    };
    btn.addEventListener('click', onTrigger);
    panel?.addEventListener('keydown', onPanelKey);
    return () => {
      btn.removeEventListener('click', onTrigger);
      panel?.removeEventListener('keydown', onPanelKey);
    };
  });

  const onDocumentPointer = (event) => {
    if (!event.target.closest('[data-slide-trigger], .slide-panel')) closeAll();
  };
  document.addEventListener('click', onDocumentPointer);

  return () => {
    document.removeEventListener('click', onDocumentPointer);
    disposers.forEach((dispose) => dispose());
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(), { once: true });
} else {
  init();
}
