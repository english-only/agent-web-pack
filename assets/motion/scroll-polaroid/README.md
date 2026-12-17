# motion/scroll-polaroid

Stacked polaroid-style cards fan out (per-card `rotate` + `translate`, staggered 90ms, 620ms ease-out) when the section enters, then settle. The fan is defined in CSS as the static state — recipe.js only adds the stacked start and the IntersectionObserver trigger — so reduced motion, old browsers or a failed script leave the deck fanned and readable, zero durations. Cards stack in one grid cell; captions use a hand-written fallback stack. Cost: ~2.4 KB CSS, ~1.5 KB JS.
