# buttons/pill-toggle

An accessible two-state pill: a `<button aria-pressed>` with two stacked labels swapped by state — only the visible one is in the accessibility tree (`visibility: hidden` on the other) — and a knob that slides inside a mini-track. The labels share one grid cell, so the pill's box never changes size. 1.6 KB CSS + 0.6 KB JS (one click listener that flips `aria-pressed`; CSS owns every visual state). Reduced motion: zero computed durations; the knob's pressed position is state, not decoration, so it applies instantly.

**Contrast, computed:** rest — ink `#1a1a1a` on white `#ffffff` = **17.40:1**; pressed — white `#ffffff` on accent `#0b5fe6` = **5.54:1**. Both ≥4.5:1. Track and knob are decorative; state is carried by the visible label plus `aria-pressed`. Focus ring `#0b5fe6` vs `#ffffff` = 5.54:1.
