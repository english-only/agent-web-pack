# Third-party licences

Every borrowed skill and schema, with the notice each licence requires. `THIRD-PARTY.md` records
what was taken and from which commit; this file carries the legal text.

## MIT License

Applies to: `taste-engine`, `wensity-layout`, `wensity-typography`, `wensity-ui-copy`,
`form-ux-skill`, `seo`, `accessibility`, `performance`, `core-web-vitals`, and the fixture
template fetched by `fixtures/generic-landing/fetch.sh`.

```
MIT License

Copyright (c) 2026 Taste Engine contributors            — taste-engine
Copyright (c) 2026 Wensity Private Limited              — wensity-layout, wensity-typography, wensity-ui-copy
Copyright (c) 2026 Achraf Ayar                          — form-ux-skill
Copyright (c) 2026 Addy Osmani                          — seo, accessibility, performance, core-web-vitals

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## `karpathy-guidelines` — MIT by declaration, licence file absent

The upstream repository (`multica-ai/andrej-karpathy-skills`, commit `2c6061`) declares MIT twice:
in its README (`## License` → "MIT") and in its plugin manifest (`.claude-plugin/plugin.json`,
`"license": "MIT"`). The manifest also names the author: `"author": {"name": "forrestchang"}` —
Jiayuan Zhang among the committers. It publishes no `LICENSE` file; a search of every commit
touching one returns none.

That is a real grant signal with a named author, and this pack redistributes the skill as MIT with
attribution to the author the work itself declares:

    Copyright (c) forrestchang (multica-ai) and contributors

No formal licence file has been added upstream, so the README and manifest declarations are the
grant's source, and this file is the notice that travels with the copy. If upstream later publishes
a `LICENSE` with a different holder, its text supersedes this attribution.
## DTCG format schema

`schemas/dtcg-2025.10.schema.json` is byte-identical to the published file at
`https://www.designtokens.org/schemas/2025.10/format.json` (sha256 `32e93b78…`), fetched 2026-11-16.

The publishing repository (`design-tokens/community-group`) licenses reports under the **W3C
Software and Document License (2015)** and test suites and other software under the **W3C 3-clause
BSD License**. The bundled schema is a build artefact and is not classified per file; both candidate
licences are permissive and both require the notice to travel. The full notice is in
`schemas/LICENSE-dtcg.txt`, which ships alongside the schema.

The input commit at the time of fetching was `882ebd6716abef9a46d8ef5fb12e82009d6cee2e`. The file
is generated, so it cannot be pinned by commit; pin the input commit and the file hash instead.

## ReadyVibe skills — Apache License 2.0

`content-trust` and `launch-verification` are vendored whole from
`moh-obaida/ReadyVibe-Skills` (commit `9dce960`). Upstream licences the repository under the
**Apache License 2.0** and ships a `NOTICE`, both of which travel with each copy:

    ReadyVibe-Skills
    Copyright 2026 ReadyVibe contributors

The full Apache 2.0 text is each skill's own `LICENSE` file; the upstream `NOTICE` is shipped
unmodified beside it. Upstream adds one caveat that travels with the work: statutes,
regulations and regulator guidance are not copied or relicensed upstream — skills point to
official sources rather than restating them. Nothing in the vendored copies changes that.

## Fixture template

`fixtures/generic-landing` clones `spacemadev/Free-blue-star-tailwind-landing-page-template` at
`d87c4b96` and never commits it. Its code is MIT; its bundled images are credited to Freepik by the
template's own README and are **not** redistributed here — `.work/` is gitignored and only the
pack's own screenshots are committed.
