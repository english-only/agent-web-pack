# Effects and navigation patterns

Named effects and navigation patterns that do not read as generic AI output. Use these
instead of "a fade-in" or "a hamburger menu". Each entry names the effect, describes it
in one line, and cites where it is known from. An effect that is not in this catalog is
not forbidden — but a generic one is.

## §1 Named effects

- **Liquid cursor reveal** — Cursor stirs a fluid simulation that reveals an image underneath. (Lando Norris site.)
- **3D page flythrough** — Tilt the entire page into a 3D world on scroll using Chrome's HTML Canvas API. (Shopify Editions.)
- **Object click momentum** — Clickable 3D shapes with physics that knock around and change colour. (Lusion.)
- **Particle disintegration** — A model made of ~150,000 particles scatters as the cursor passes through. (Igloo.)
- **Genie scroll** — Cards pinch like the Mac Genie effect while scrolling and snap back when scrolling stops.
- **3D product flip** — Scrolling spins a product can/model in 3D and swaps its label mid-turn.
- **Hyperspace tunnel** — Scrolling flies the viewer down a tunnel of media assets that stretch to warp speed.
- **Clip-path reveal** — Homepage hidden under a mask that grows from a thin line to full screen.
- **Cylinder carousel** — Cards arranged around a giant tilted 3D cylinder.
- **Agentic build** — A swarm of cursors builds the site from scratch as you scroll.
- **Action spiral** — A central glass spine covered in flowers spirals down through projects.
- **Dynamic hand** — The whole experience revolves around a large animated hand interacting with the page.
- **Infinite gallery** — A wall of projects draggable infinitely in any direction.
- **Zero gravity** — Panels float around a person hovering mid-air.
- **3D environment** — Objects exist in 3D space and act as clickable buttons.
- **Dust hologram** — A 3D projection blows apart like dust when the cursor passes through it.
- **Fluid sim** — Cursor stirs a fluid solver that warps the video background.
- **Image trail** — Every ~90px of cursor travel drops a new photo.
- **Scroll-driven 3D** — Scrolling pushes ~36,000 particles along a 3D path.
- **3D carousel** — Scroll turns cards around a virtual cylinder.
- **Mask reveal** — Each card unmasks while its photo zooms out.
- **Halftone shader** — Video redrawn as dots, cursor scrubs it.
- **Text scramble** — Letters cycle through random characters, then lock in.
- **Ripple distortion** — Cursor drops rings that push pixels outward.
- **Hover preview** — Hovering a row makes preview photos slide to it.
- **Parallax layers** — Layers move at different speeds to create depth.
- **Scroll video** — Video playback driven by scrolling.
- **Link preview** — Hovering a link shows a preview of its destination.
- **Rising lines** — Lines rise/draw in as elements enter.
- **Hero zoom** — Hero image zooms on scroll.
- **Circle reveal** — Content revealed through an expanding circle.
- **Film grain** — Grain overlay adds texture.
- **Curved text** — Text follows a curved path.
- **Logo menu** — Logo doubles as or opens the menu.
- **Sticky titles** — Titles stick while content scrolls past.

## §2 Navigation patterns

- **Morphing navigation** — Opening menu reveals images that change on link hover.
- **Top morphing navigation** — Small pill at top expands into a menu with a bounce.
- **Layered drawer** — Menu drops down in coloured layers.
- **Right side drawer** — Menu slides in from the right over the page.
- **Bottom morphing navigation** — Button at bottom grows upward into a menu.
- **Serif side drawer** — Side drawer with elegant serif typography.
- **Diagonal full screen** — Whole site moves diagonally to reveal menu.
- **Minimal top morph** — Small pill stretches into a menu.
- **Page drop navigation** — Entire page drops down to show menu underneath.
- **Push-down drawer** — Site pushes down to reveal navigation.

## Mapping to existing assets

`assets/motion/` already ships 16 primitives (directional-slide, instant-theme-switch,
magnetic-button, marquee, press-scale, reveal-up, scroll-photo-trail, scroll-polaroid,
scroll-pond-reveal, scroll-pour, scroll-sunset, shake-on-error, smooth-height,
spotlight-card, spring-return, tooltip-delay). Where a named effect above is close to one
of those, prefer the asset. Where it is not (most of §1), treat the entry as a direction
to design against, not a recipe to copy — implement via the project's own motion tokens
and honour `prefers-reduced-motion`. See `assets/motion/` and `standards/visual.md` (Motion).
