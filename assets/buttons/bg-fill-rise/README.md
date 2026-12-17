# buttons/bg-fill-rise

Hover pours the accent up from the bottom edge while the label colour flips to white through a duplicated label layer: one absolutely positioned pseudo (`accent` panel + white copy of the label from `data-text`) rises over the resting label, so the resting text never sits on a mid-tone during the fill. Keep `data-text` identical to the label text — it is the hover label. 1.2 KB CSS, 0 JS. Reduced motion: zero computed durations, hover shows the filled state instantly.

**Contrast, computed:** rest — accent `#0b5fe6` on white `#ffffff` = **5.54:1**; hover — white `#ffffff` on accent `#0b5fe6` = **5.54:1**. Both ≥4.5:1, checked as separate pairs rather than one gradient flip. Focus ring `#0b5fe6` vs `#ffffff` = 5.54:1.
