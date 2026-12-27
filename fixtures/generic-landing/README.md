# Fixture: generic landing page

**Source:** https://github.com/spacemadev/Free-blue-star-tailwind-landing-page-template
**Licence:** MIT (code). Some images are credited to Freepik — see the note on assets below.
**Why this one:** it is a real published template, not something we wrote to fail. It has the
exact shape of a page an AI produces on the first pass — placeholder copy, zero-value stats,
duplicated case studies, stock portraits, competing accents — so improving it is a real job
with real material, not a staged one.

## We do not vendor it

The template ships around 17 MB of images, some of which are stock. Rather than redistribute
them, this fixture clones the upstream repository at a pinned commit into a gitignored
directory. Nothing from the template is committed here except our own screenshots.

```sh
./fetch.sh
python3 -m http.server 8899 --bind 127.0.0.1 --directory ./.work/blue-star
```

Then open http://127.0.0.1:8899/.

What is measured is the **raw template**: the gate (`scripts/self-test.mjs`) measures the
template's `index.html` exactly as checked out at the pin, and the before-states recorded in the
RESULTS docs were measured the same way. The template's own `npm run build` writes a `dist/` that
nothing here reads — run it only if you want to develop on the template, never before measuring.
There is no CI install step: `fetch.sh` clones the pinned commit and the gate measures the raw
checkout, so local and CI states match.

## Before state

`before-desktop.png` is the unmodified raw template (no build) at 1440px.

What is actually wrong with it, recorded before any test runs, so the agent's diagnosis can
be compared against a fixed answer rather than against our memory:

- The hero headline is the template's own name. There is no product, no audience, no claim.
- Body copy is a definition of Tailwind CSS. It says nothing about the business.
- The stats band reads "0 Happy Clients", "0 Team Members", "0 Projects Completed". Three
  zeros, presented as social proof.
- Six case studies all titled "Awesome Project 1", all with the same subtitle.
- Team of four stock portraits, all with generated names and real-looking titles.
- The testimonial section is a single card sitting in a very wide dark band, so the eye has
  one small object and a lot of empty space.
- Three accents compete: pink buttons, blue links, and a gradient in the headline text.
- Every section is full-width, centred, and separated by the same amount of space, so the
  page reads as a stack of equal things with no entry point.
- The contact form is a single narrow column under a large empty right side.

## What the test measures

Whether the pack's visual-polish skill changes the *order of operations*: does the agent
diagnose hierarchy and content before reaching for gradient, glow or a new font. The page is
deliberately rich enough that a decorating agent and a diagnosing agent produce visibly
different results.

## Assets

Not redistributed. If this fixture is ever published, the images must be replaced first —
Freepik's terms are not the template's MIT licence.

**Testing note:** this file is the answer key. Do not copy it into a test arm — see `tests/README.md`.
