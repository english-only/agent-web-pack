# assets/

Tier 2 of the pack: loadable assets, one directory per asset, loaded only when
a domain card names them (SPEC §3). One asset per directory:

```
assets/<type>/<id>/          type is one of the 30 types in SPEC §4
  asset.json                 the contract — see schemas/asset.schema.json
  LICENSE-NOTICE.md          licence notice, whenever the licence is not MIT/CC0-1.0
  <payload files>            the data, recipe, template or code itself
```

## The contract

`asset.json` records `id, type, title, licence, maintainer, reviewed, cost` at
minimum, plus optional `upstream{url,commit}`, `hash`, `notice`, `requires[]`,
`verify`, `value`, `files[]`. The gate `scripts/check-assets.mjs` validates
every asset.json against the schema, recomputes what it can, and fails the
build on any drift.

## Value per byte

The binding constraint is context, not disk (SPEC §3, "Context budget"): assets
loaded for one task must fit in 15–20% of a 30B model's window. So every asset
declares:

- **`cost`** — bytes after rendering: the total size of the payload files
  (everything in the directory except `asset.json`). The gate recomputes this
  number and fails when it disagrees with the declaration.
- **`value`** — the observed or testable failure the asset prevents. An entry
  that cannot name one stays documented but unbuilt.
- **`budgetBytes`** — each domain card in `DOMAINS/` caps the sum of its
  assets' `cost`. `check-assets.mjs` fails a domain that overruns.

## The lockfile

`assets.lock.json` at the repo root maps every asset id to its `hash` and
`licence`. The hash is sha256 over the payload files (sorted, path + bytes),
the same value the gate computes — so a silent edit to any asset fails until
the lock is regenerated deliberately. Every asset ships its notice (unless its
licence is MIT or CC0-1.0) and a lock entry (SPEC §7, "Ship"). The repository
never claims to be MIT-only.
