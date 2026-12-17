# buttons/press-depth

A solid primary button that reads as a physical key: it rests on a 4px darker base edge, sinks `translateY(4px)` on `:active` while the base collapses to nothing, and springs back with a back-out bezier. Pressing is fast and plain (70ms ease-out); the return carries the spring (240ms). Works on touch and keyboard activation — the press state is not hover-gated. 1.3 KB CSS, 0 JS. Reduced motion: zero computed durations; the pressed state still applies, instantly.

**Contrast, computed:** white `#ffffff` on accent `#0b5fe6` = **5.54:1** in both states (the press moves position and shadow, never colour). The base edge and drop shadow are decorative shading. Focus ring `#1a1a1a` vs `#0b5fe6` = 3.14:1.
