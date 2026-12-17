# buttons/arrow-slide

Hover slides the label left and an arrow slides into the freed right gutter — a two-layer swap on `transform`/`opacity` inside a clipped shell, so the button's box never changes and nothing reflows. 0.9 KB CSS, 0 JS. Every moving declaration sits inside `prefers-reduced-motion: no-preference`, so reduced users get instant swaps and zero computed durations.

**Contrast, computed (WCAG relative luminance):** white `#ffffff` on ink `#1a1a1a` = **17.40:1** in both states (the label never changes colour). Focus ring `#0b5fe6` vs `#1a1a1a` = 3.14:1. The arrow is decorative (`aria-hidden`); the label carries the meaning.
