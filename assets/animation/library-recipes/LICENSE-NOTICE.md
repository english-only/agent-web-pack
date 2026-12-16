# License notice — animation/library-recipes

## The asset itself

The recipes, demo and decision rule in this directory were authored for this pack,
not vendored. Copyright (c) 2026 Agent Web Pack contributors. Released under the
MIT License: permission is granted, free of charge, to use, copy, modify, merge,
publish, distribute, sublicense and/or sell copies, subject to including the
above copyright notice in all copies or substantial portions.

## The libraries the recipes target

This asset **depends on nothing** and **redistributes nothing**. The recipes
import `animejs` and `motion` — they are dependencies the *user's project*
installs, at install time, per `standards/libraries.md`. Their licences were
verified 2026-12-09 and recorded there and in `THIRD-PARTY.md`:

- **`motion`** — © Motion B.V., MIT. https://github.com/motiondivision/motion
- **`animejs`** — © Julian Garnier, MIT. https://github.com/juliangarnier/anime

No source file from either library is vendored, copied or bundled into this
pack, so no third-party copyright is carried here. Both licences require the
copyright notice to travel with the installed packages in the user's project,
where their own licence files already do that.

**Check at install, not by memory:** licences can change between versions.
Re-verify each library's `LICENSE` file when the pinned version in
`standards/libraries.md` is bumped.
