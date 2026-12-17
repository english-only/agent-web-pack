# motion/scroll-sunset

The sky sets as the user scrolls: an oversized gradient layer (240% of the section) slides upward via `translate3d` as scroll progress advances — the compositor-friendly equivalent of animating `background-position` — while content counter-drifts 56px for parallax. One rAF-throttled handler writes both transforms; CSS owns 90ms linear smoothing. Static fallback: the gradient fills the section, content still. Cost: ~1.7 KB CSS, ~2.1 KB JS. Reduced motion or a failed script: no drive, no durations, nothing hidden.
