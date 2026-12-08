# motion/reveal-up

Staggers the entrance of content already on screen at load: 16px rise + fade, 480ms, `cubic-bezier(.16,1,.3,1)`, 60ms steps between siblings. Use it on a page's opening block or list; not for scroll-triggered reveals (that needs JS) and not for anything a user waits on. Cost: 1.8 KB CSS, 0 JS, 0ms of scripting. Reduced motion: the animation block lives inside `prefers-reduced-motion: no-preference`, so reduced users get the finished page instantly — no hidden content, no durations at all.
