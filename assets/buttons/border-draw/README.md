# buttons/border-draw

A ghost button whose 2px accent border draws itself on hover from two opposite corners: the top-left pseudo grows `width`/`height` (top + left edges) while the bottom-right pseudo grows the mirrored pair. Both pseudos are absolutely positioned with `box-sizing: border-box`, so the button's box and the label never move. 1.1 KB CSS, 0 JS. Reduced motion: zero computed durations, hover shows the full border instantly.

**Contrast, computed:** ink `#1a1a1a` on white `#ffffff` = **17.40:1** in both states (label constant). Accent border `#0b5fe6` vs `#ffffff` = 5.54:1 (non-text boundary needs 3:1). Focus ring `#0b5fe6` vs `#ffffff` = 5.54:1. At rest the button reads as a plain text button — the draw replaces a static frame, deliberately.
