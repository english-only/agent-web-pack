# buttons/loading-state

A button with a real send cycle, no dependencies: click → disabled, `aria-busy="true"`, spinner + "Sending…" → check + "Sent", announced through a visually-hidden `role="status"` region → reset to idle after 2s. CSS owns every visual state (`data-state`); 1.7 KB CSS + 1.9 KB JS owns the attribute flips and two timers, per-element and disposable via `init()`. Replace the 1200ms simulated send with the real request's resolve. Reduced motion: zero computed durations — the spinner ring sits still and the label carries the state, so nothing is hidden.

**Contrast, computed:** idle and busy — white `#ffffff` on accent `#0b5fe6` = **5.54:1**; done — white check + label on accent = **5.54:1**. The spinner is decorative (`aria-hidden`); the check conveys success and meets 3:1 at 5.54:1. Focus ring `#1a1a1a` vs `#0b5fe6` = 3.14:1.
