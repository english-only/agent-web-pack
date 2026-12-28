# motion/magnetic-button

A button leans up to 12px toward the pointer and springs back on leave (`cubic-bezier(.34,1.56,.64,1)`, 140ms return). Use it on one primary CTA per view; not on links, small controls, or anything the user must aim precisely. Cost: 1.4 KB CSS + 2.0 KB JS; a `requestAnimationFrame` per pointermove only while hovering. Reduced motion or a coarse pointer: the script never binds a listener and the CSS block never matches — a plain static button.
