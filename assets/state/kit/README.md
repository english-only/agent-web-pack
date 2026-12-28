# state/kit

Real markup for the states a page forgets: loading, empty, error, success (plus disabled), as `st-` classes and sixteen `<template>`s for a list, a table, a form and a card. `demo.html` toggles them live with ~20 lines of dependency-free JS.

The five rules the kit enforces:

1. Every interactive surface has all four states — never just the happy path.
2. Loading uses `role="status"` with `aria-busy`, skeletons plus an sr-only "Loading …" line.
3. Errors are announced (`role="alert"`), name the cause, and always offer a retry.
4. Empty states say what to do next: one sentence, one action.
5. A state not tied to a request does not animate — only the loading skeleton pulses, inside `prefers-reduced-motion: no-preference`.

Contrast and a11y: muted ink ≥ 6:1 on every surface it sits on; danger/success text ≥ 4.5:1 on their tints; colour never carries a state alone (icon + wording); 44px buttons; `:focus-visible` outlines; disabled controls keep readable ink (no opacity). Verify: `node scripts/test-state.mjs`.
