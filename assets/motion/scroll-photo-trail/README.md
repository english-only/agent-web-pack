# motion/scroll-photo-trail

A horizontal strip of images pinned in the viewport while the user scrolls vertically: the section is 240vh tall, a `position: sticky` stage holds one screen, and scroll progress maps 1:1 to one rAF-throttled `translate3d` on the track with 90ms linear smoothing. `overflow: clip` (not `hidden`) keeps sticky tracking the viewport and the translated strip off the document width. Static fallback: the strip is a plain wrapped grid, all images visible. Cost: ~2.5 KB CSS, ~2 KB JS. Reduced motion or a failed script: no pin, no durations.
