# buttons/ghost-to-solid

A ghost button — transparent, 2px accent border, accent text — that fills to solid accent on hover, the label flipping to white. Colour only ever changes between two pre-checked pairs, so the flip never crosses a mid-tone where contrast dips. 0.8 KB CSS, 0 JS. Reduced motion: zero computed durations; the swap stays instant.

**Contrast, computed:** rest — accent `#0b5fe6` on white `#ffffff` = **5.54:1**; hover — white `#ffffff` on accent `#0b5fe6` = **5.54:1**. Border (non-text boundary) vs `#ffffff` = 5.54:1, needs 3:1. Focus ring `#1a1a1a` vs `#ffffff` = 17.40:1, deliberately different from the hover fill.
