# motion/spotlight-card

A 220px radial highlight follows the pointer across a card (fade-in 140ms, `cubic-bezier(.16,1,.3,1)`); `:focus-within` gives keyboard users the same cue. Use it on a few large cards that invite exploration; not on dense data or text you need to read while pointing. Cost: 1.3 KB CSS + 1.5 KB JS; two custom-property writes per pointermove, no layout work. Reduced motion or a coarse pointer: no transition is declared and the script never binds — any hover glow appears instantly, zero animated elements.
