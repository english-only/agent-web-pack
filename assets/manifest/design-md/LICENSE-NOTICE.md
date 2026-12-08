# Licence notice — `manifest/design-md`

The DESIGN.md manifest format is specified by **google-labs-code/design.md**
(<https://github.com/google-labs-code/design.md>), © Google Labs, licensed under
the **Apache License, Version 2.0**. This asset vendors that format
specification — the YAML front-matter token schema, the `{path.to.token}`
reference syntax, and the canonical section order (Overview, Colors, Typography,
Layout, Elevation & Depth, Shapes, Motion & Micro-interaction, Voice & Content
Strategy, Components, Do's and Don'ts) — pinned to upstream commit
`a99ad1464276ee11fdf0ee875db579304eeed0e5` (2026-12-07, verified against the
upstream `LICENSE` file at that commit).

- `template.md` is a pack-authored skeleton following the upstream format. Its
  worked-example token names and palette values adapt the spec's and README's
  own examples (Apache-2.0).
- **Pack extensions beyond the upstream alpha spec**, marked in `template.md`
  and enforced only by `scripts/design-lint.mjs` (the upstream CLI is not run
  by the gate):
  - the `brief:` block — the six discovery answers from SPEC §5;
  - the `` `{brief.<field>}` `` landing reference the utilisation gate checks;
  - the px/rem-only dimension rule and 6-digit-hex color rule, required so the
    token tree converts losslessly to DTCG 2025.10
    (`schemas/dtcg-2025.10.schema.json`); named CSS easing functions are
    converted to their canonical cubic-bézier control points.

Full licence text: <https://www.apache.org/licenses/LICENSE-2.0> (vendored
verbatim upstream in the repository's `LICENSE` file at the pinned commit).
The pack records this asset in `assets.lock.json` under licence `Apache-2.0`;
the repository as a whole remains MIT with mixed permissive components.
