# motion/scroll-pond-reveal

A radial `clip-path: circle` expands from the section's centre as it enters the viewport — a stone dropped in a pond — with a one-shot ripple ring on `::after`. IntersectionObserver adds `.is-in` once (threshold 0.3); CSS owns the 900ms ease-out clip transition and the 1100ms ripple. Guards: `html[data-scroll-fx]` opt-in only when the observer exists and reduce is off; transitions arm on a later frame. Cost: ~2.3 KB CSS, ~1.8 KB JS. Reduced motion or a failed script: the section simply reads, zero durations.
