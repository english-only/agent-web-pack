# motion/scroll-pour

Content pours in from the top as its section scrolls into view: each element drops 28px into place while a `clip-path: inset` wipes it open downward, staggered 70ms per `data-pour` order. Driven by IntersectionObserver (Baseline everywhere since 2019) with `.is-in` added once per element. Guards: `html[data-scroll-fx]` opt-in is set only when the observer exists and reduce is off; transitions arm on a later frame so opt-in never flashes. Cost: ~1.6 KB CSS, ~1.9 KB JS. Reduced motion or a failed script: the finished page, zero durations.
