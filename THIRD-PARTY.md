# Third-party sources

Everything the pack borrows from someone else, pinned and attributed. Nothing here is
rewritten and republished as ours.

| Asset | Upstream | Licence | Pinned at | Local path | Modified |
|---|---|---|---|---|---|
| Karpathy guidelines | https://github.com/multica-ai/andrej-karpathy-skills | MIT by declaration (README + plugin manifest, which names the author `forrestchang`); no upstream `LICENSE` file — notice in `THIRD-PARTY-LICENSES.md` | commit `2c606141936f1eeef17fa3043a72095b4765b9c2` | `.agents/skills/karpathy-guidelines/SKILL.md` | Upstream text kept verbatim. A clearly separated "Pack overlay" adds two rules: asking always carries a default, and "verified" means a check ran. Frontmatter description reordered so the trigger clause leads. |
| DTCG format schema | https://www.designtokens.org/schemas/2025.10/format.json | W3C Software and Document License 2015 (reports) or W3C 3-clause BSD (software) — permissive, notice required. Text in `schemas/LICENSE-dtcg.txt`. | file is generated, so pinned by input commit `882ebd67` and hash, fetched 2026-11-16 | `schemas/dtcg-2025.10.schema.json` | Byte-identical, unmodified. Vendored so the token check runs offline. |
| Wensity typography skill | https://github.com/wensity/skills | MIT (Wensity Private Limited) | commit `ec90193fb5d7aeb84288a2c552ddd64388dcff58` | `.agents/skills/wensity-typography/SKILL.md` | Body unmodified. Added `license` and `metadata` to the frontmatter only. |
| Wensity UI copy skill | https://github.com/wensity/skills | MIT (Wensity Private Limited) | commit `ec90193fb5d7aeb84288a2c552ddd64388dcff58` | `.agents/skills/wensity-ui-copy/SKILL.md` | Frontmatter metadata added, plus a labelled **Pack overlay** section at the end that makes sample content labelled rather than passed off as real. Body otherwise unmodified. |
| Wensity layout skill | https://github.com/wensity/skills | MIT (Wensity Private Limited) | commit `ec90193fb5d7aeb84288a2c552ddd64388dcff58` | `.agents/skills/wensity-layout/SKILL.md` | Body unmodified. Added `license` and `metadata` to the frontmatter only. |
| Addy Osmani site-audit skill | https://github.com/addyosmani/web-quality-skills | MIT | commit `afa8da942115f2961fdbfa80807ea0b232ff6c00` | `.agents/skills/web-quality-audit/` | Unmodified apart from frontmatter metadata, and the description reordered so the trigger clause leads. Vendored so the `seo` and `accessibility` skills' cross-links resolve. |
| Addy Osmani SEO skill | https://github.com/addyosmani/web-quality-skills | MIT | commit `afa8da942115f2961fdbfa80807ea0b232ff6c00` | `.agents/skills/seo/` | Frontmatter `metadata.pack` and `metadata.upstream` added, and the description reordered so the trigger clause leads. |
| Addy Osmani accessibility skill | same repo | MIT | same commit | `.agents/skills/accessibility/` | Same treatment; description reordered so the trigger clause leads. |
| Addy Osmani performance skill | same repo | MIT | same commit | `.agents/skills/performance/` | Same treatment; description reordered so the trigger clause leads. |
| Addy Osmani Core Web Vitals skill | same repo | MIT | same commit | `.agents/skills/core-web-vitals/` | Same treatment; description reordered so the trigger clause leads. |
| Form UX skill | https://github.com/achraf-ayar/form-ux-skill | MIT | commit `7ba09263075fc138b771aa570377485d39af2b84` | `.agents/skills/form-ux-skill/` | Vendored whole (`tests/` included). Added `license` and `metadata` to the frontmatter only; `metadata.version` declared as the vendored baseline "1.0.0". |
| Taste Engine | https://github.com/kennedys0/taste-engine | MIT | commit `9373027db85dd610b1155c085a5babb87dccf938` | `.agents/skills/taste-engine/` | Vendored upstream's `skills/taste-engine/` subtree including its `tests/`, plus its `INSTALL.md` at the skill root, so its internal references and its own `scripts/validate-pack.py` resolve and pass. The repository root (`bin/`, `docs/`, demo assets) is not vendored. Frontmatter gained `metadata.pack` and `metadata.upstream`; description rewritten to trigger phrases only (the workflow rules it carried are stated in the body, which is untouched). |
| Blue Star landing page (test fixture) | https://github.com/spacemadev/Free-blue-star-tailwind-landing-page-template | MIT for code; bundled images credited to Freepik and **not** redistributed | commit `d87c4b96e3bc6b9af67d5e0f10ac99b3c12ae38b` | `fixtures/generic-landing/` (fetched at test time, gitignored) | Unmodified. Never committed. |
| ReadyVibe content-trust skill | https://github.com/moh-obaida/ReadyVibe-Skills | Apache-2.0 ("Copyright 2026 ReadyVibe contributors"); `LICENSE` and `NOTICE` ship with the skill and the notice is in `THIRD-PARTY-LICENSES.md` | commit `9dce96086516c4ab5526e9fc9ecc4ac56d4e1f42` | `.agents/skills/content-trust/` | Vendored whole (its `scripts/` and `references/` included) so it runs as upstream ships it. Frontmatter `metadata` gained `pack`, `version`, `upstream` and `vendored`; body otherwise unmodified. |
| ReadyVibe launch-verification skill | https://github.com/moh-obaida/ReadyVibe-Skills | Apache-2.0 (same holder); `LICENSE` and `NOTICE` ship with the skill, notice in `THIRD-PARTY-LICENSES.md` | same commit | `.agents/skills/launch-verification/` | Same treatment: vendored whole, frontmatter `metadata` added only. |

## Linked, not vendored

| Asset | Upstream | Licence | Why a link, not a copy |
|---|---|---|---|
| Research agent pitfalls | https://github.com/jackiectl/research-agent-pitfalls (branch `universal-core`, commit `6e4c5c0a6938bc5fa97437fcc6d909343641c9cc`) | MIT (`LICENSE` in the repo) | 36 numbered rules (R01–R36) that overlap this pack's concerns, but its own README says "prose is context, not enforced configuration" — a vendored copy would be advice without a mechanism. We take the two rules we actually enforce as checkers (`check-provenance.mjs` ≈ R01's "every number is generated"; `check-scope-dodges.mjs` and R02 share the principle that a legitimate exit — reporting the blocker — is taken instead of inventing a clean result) and cite R05 ("verify by re-execution, never the agent's own account") in `content-honesty`. The rest stays upstream, read on demand. |

## Referenced libraries (not vendored)

Recommended dependencies the pack does not carry. Licence facts below were read from the licence
files on 2026-12-09; re-verify at install (SPEC §8). The decision table that uses them is
`standards/libraries.md`.

| Library | Upstream | Licence / holder | Weight | Disposition |
|---|---|---|---|---|
| React Bits | https://github.com/DavidHDev/react-bits (53.8k★) | MIT + Commons Clause v1.0, "Copyright (c) 2026 David Haz". Use in any product including commercial; may **not** sell, sublicense, or redistribute the components "alone, in a bundle, or as a ported version". Copy-paste distribution, no npm package. | n/a (copy-paste) | **Recommend — in the user's project only.** Never vendored here; a close reimplementation in the pack is a "ported version", which is exactly what the clause forbids (`standards/libraries.md`). |
| Kokonut UI | https://github.com/kokonut-labs/kokonutui | MIT, "Copyright (c) 2025 kokonutUI" | 133 components | **Recommend.** shadcn registry; vendor, link and copy all allowed with notice. |
| Watermelon UI | https://github.com/WatermelonCorp/watermelon-platform (the `watermelon-ui/watermelon-ui` URL is a 404 — do not cite it) | MIT, "Copyright (c) 2026 Watermelon Platform Contributors" | 516 components, 131 animated, 189 blocks | **Recommend.** |
| Apache ECharts | https://github.com/apache/echarts, npm `echarts` 6.1.0 | Apache-2.0, Apache Software Foundation | **60MB unpacked** | **Recommend with caveat** — targeted imports mandatory; a full import ships every chart type for the ones actually rendered. |
| Anime.js | https://github.com/juliangarnier/anime, npm `animejs` 5.0.1 | MIT, "Copyright (c) 2025 Julian Garnier" | 2.4MB | **Recommend.** |
| Motion | https://github.com/motiondivision/motion, npm `motion` 15.0.2 | MIT, "Copyright (c) 2024 Motion B.V." | 1.1MB | **Recommend.** |
| Tailark blocks | https://tailark.com | MIT, Irung 2025 (file spelled `LICENCE.md`) | copy-in blocks | **Recommend.** |
| Magic UI | https://github.com/magicuidesign/magicui | MIT | copy-in components | **Recommend.** |
| Motion Primitives | https://github.com/ibelick/motion-primitives | MIT (file `LICENCE.md`) | copy-in components | **Recommend.** |
| designtaste (reference MCP) | https://github.com/ethanplusai/designtaste; remote MCP `designtaste.wtf/api/mcp/` | MIT for the code; **screenshots belong to the site owners** | 9 tools | **Recommend — the default reference tool.** Extracts real type, scale and spacing into `BRAND.md`, so it produces measured values, not screenshots to copy from. |
| Awwwards MCP | https://github.com/INSANE0777/Awwwards-mcp (1.2k★, active) | MIT for the code | 42 tools | **Recommend with caveat** — it scrapes awwwards.com, and its own docs call the trademark/legal gate "unresolved". Use as inspiration browsing, never as a copying pipeline. |
| Design Inspiration MCP | repo URL not verified this session — do not cite one from memory | MIT | 8 platform scrapers | **Avoid.** One commit ever, 10 stars, and it scrapes Mobbin (a paid service) among its 8 platforms — fails on maintenance and on terms of service. |

## Licence notices

Every borrowed skill carries a `LICENSE` file, and the full notices — MIT text per holder,
the Apache-2.0 holder for the ReadyVibe skills, the unverifiable status of
`karpathy-guidelines`, and the W3C notice for the DTCG schema — are in
`THIRD-PARTY-LICENSES.md`. `npm run verify` fails if a vendored skill has no licence file or no
`license` field.

## Updating a borrowed asset

0. Run `npm run check:drift` to see which pins have moved and which local files use them.
1. Fetch the upstream at the new commit and diff it against the local copy.
2. If upstream changed, re-apply only the local overlay, never a hand-merge of prose.
3. Update the pinned commit in this table and in the file's own source line.
4. Re-run whatever test covers it before accepting the update.

## Before publishing this repo

- Confirm the licence on each asset still matches what is recorded here.
- The fixture template's images must not ship. Only our own screenshots are committed.
