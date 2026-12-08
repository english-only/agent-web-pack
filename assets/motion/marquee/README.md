# motion/marquee

A seamless horizontal ticker: the run of items ships twice, a 36s linear animation slides the track by exactly half its width, and hover or focus pauses it. Use it for a handful of short headlines that users do not have to catch; not for anything a user must read in full or act on under time pressure. Cost: 1.6 KB CSS, 0 JS, one compositor-only transform loop. Reduced motion: the belt never moves — the track wraps like a normal list and every item is visible; the duplicated copy stays `aria-hidden`.
