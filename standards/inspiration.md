# Inspiration and references

Where to look when the question is "what should this feel like". Reference material is for
direction, never for copying, and the distinction is the whole point of this file.

- **Standard** — an external requirement.
- **Policy** — our rule.
- **Heuristic** — a good default with exceptions.

---

## The rule

**Policy.** A reference tells you what decision someone made; it does not give you permission
to make their page. Take the decision — the type scale ratio, the amount of space around the
hero, the way the accent is used once — and rebuild it with the project's own content, tokens
and brand. Never lift a layout wholesale, never copy copy, and never reproduce someone's
photography.

**Policy.** Three references maximum, and name what you took from each. "Make it look like
Linear" is not a direction; "one accent used only on the primary action, and a lot of space
around a single claim" is.

**Standard.** If a reference's imagery, illustration or iconography is going to be reused, its
licence governs that, not the fact that it's visible on the web. Copying an image is a licence
question before it's a design question.

## The engine and the guardrail

**Policy.** Direction is decided by a borrowed engine. `taste-engine` (MIT) carries the style
packs and the anti-slop rules; we do not rewrite them. Our layer decides whether the result
holds, which does mean overruling the engine on a dozen specific points — they are listed below so
the overrule is deliberate rather than accidental.

**Policy. The ladder, in order:** safety and accessibility → what the person asked for → the
project's own design system and tokens → the style pack → the engine's defaults. The engine states
the same order, with one difference worth naming: it files the project's brand and the pack on the
same rung, and we do not. A project's system is non-negotiable; a pack fills it.

**Policy.** Two different requests, two different behaviours. *Repair* — "the spacing is off", "it
doesn't fit" — preserves everything and fixes the named defect. *Redesign* — "make it pop", "it
looks generic" — replaces the look, and a change nobody can see at a glance is not a redesign.
Refinement that splits the difference is the failure mode.

**Policy. Discovery overrule (SPEC §5) — narrow and recorded.** The engine asks one style
question and its own `.agents/skills/taste-engine/references/discovery.md` says "do not ask broad questionnaires". For
build and redesign this pack overrules that deliberately: the weak-model runs assumed an
audience, a tone and a purpose and designed for none of them, which is a measured reason,
not a stylistic one. The overrule keeps the engine's shape — its style question remains the
first question, up to three pack topic questions follow it in one batch, and the interactive
total never exceeds seven; only a genuinely ambiguous greenfield build escalates to the
two-batch ceiling of ten. The banks, schema and gate live in `questions/`,
`schemas/question.json` and `scripts/discover-lint.mjs`, and the procedure in
`standards/discovery.md` — the engine's text and this rule do not silently disagree. In a
non-interactive run, this pack still grants the authorisation the engine requires: choose a
provisional, reversible style, name it, and continue. The authority is ours, not the
engine's — its `SKILL.md` permits an autonomous default but does not create one. Do not
fabricate an answer, and do not stall.

**Policy.** Content is checked before the style question, not after it. The engine's sequence
puts copy at step six; its own anti-slop reference says content comes before ornament. We follow
the reference, not the sequence.

**Policy.** A style pack may use more than the four colour roles when its identity depends on it —
Art Deco's three metals, for example — but every pair still has to clear the contrast minimums,
and the extra roles need to be a decision the person agreed to, not a side effect.

**Policy.** The engine's canonical seven-section landing template governs its own showcase pages.
A product page follows its content; deleting a section is allowed.

**Policy.** Gradient, metallic or clipped text must be checked at its lightest and darkest stops.
The measurement counts such elements and tells you it cannot sample them; if both stops don't
clear 4.5:1, the treatment isn't used.

**Policy.** No font is loaded from a host, and no stock image is used, without asking. A named
face or photo in a pack is a proposal.

**Policy.** When a style pack and a typography rule disagree, the pack wins only if the person
chose that style. Art Deco asks for serif display faces and tracked capitals; `wensity-typography`
says sans only. Both are right in their own frame: with a chosen direction, follow the direction;
with no direction, follow the typography rule.

**Policy.** The engine's responsive floor (equal card heights, never an orphan card) is about its
own showcase grids. On a product page, deleting a weak card beats stretching three to fit, and
`wensity-layout`'s "equal heights only for equal content" is the rule that applies.

**Policy.** The engine's built-in SEO module is for its showcase pages. For a real site, use the
`seo` skill and `standards/seo.md`, and check with `measure.mjs --seo`; don't let two owners give
the page two different titles.

**Policy.** After a redesign, prove the change rather than describing it. Run
`node scripts/compare.mjs <before> <after>` and show the person the side-by-side image. Under ten
percent of the first screen changed and you made a tidy-up, not a redesign — say so rather than
calling it done.

**Policy.** Whatever the engine decides, `standards/content.md` and `scripts/measure.mjs` still
apply. A bold direction does not excuse placeholder copy, one accent, or four failing contrast
pairs.

## Where to look

**Agent-accessible (an MCP, so the agent can search rather than guess).**

**Verified 2026-12-09 and 2026-12-17 (licence + existence checked, not just search results).**

designtaste (ethanplusai/designtaste, MIT code, 266★) — the default. A remote MCP at
`designtaste.wtf/api/mcp/` (9 tools: browse, search, find_similar, random) over its own curated
gallery, no API key, plus an agent skill whose helper extracts **measured** type, scale and spacing
values from an anchor site into `BRAND.md`. Measured values, not screenshots; its MIT covers code
and docs only, screenshots stay the property of the sites shown.

awwwards-mcp (`INSANE0777/Awwwards-mcp`, MIT code, 1.2k★, active, 42 tools) — the alternative with
a caveat we accept and repeat: it scrapes awwwards.com, its own docs call the trademark and legal
gate "unresolved", and several tools are labelled non-commercial. Install it only on request, and
never point it at work being published under this pack.

design-inspiration-mcp (notsointresting, MIT) — **avoid.** One commit ever, 10 stars, and it
scrapes eight platforms including Mobbin, a paid product. Existence is not quality.

Made Good Designs (`madegooddesigns.com/inspiration/mcp`, free, no key, includes CC0 content) —
the cleanest legal position of the set; optional third.

INSPO and A1 Gallery remain fine if already installed; they were our earlier defaults and nothing
here revokes them.

**Human-browsable (use only if the person is driving).**

Land-book, Lapa Ninja, Godly, One Page Love, SiteInspire, Awwwards. Useful to a designer
looking at a screen; not usable by an agent without scraping, which is slow, fragile and a
terms-of-service problem. Do not scrape them.

**Policy.** No MCP is required. With none installed, the agent works from the standards and
from what the project already contains. Reference tools make a direction easier to find; they
are never the source of a rule.

## Optional engines already on the machine

**Policy. `taste-engine` is the default engine.** A pack should not change behaviour depending on
what happens to be installed on a machine, so the route always starts there.

**Policy.** If the person asks for a specific engine, use it. Two are worth knowing about:

`impeccable` — `bolder`, `louder`, `overdrive` and `redesign` are the most directed answer to
"make it pop". Apache 2.0, but it ships a downloading launcher, so the pack recommends it rather
than vendoring it.

`design-taste-frontend` — strong anti-slop direction, but it carries no licence file, so it is never
vendored and never selected automatically. It is fine to use when the person asks for it; do not
redistribute it.

**Policy.** Whichever engine runs, the guardrail does not change: the content check, the
standards, and `scripts/measure.mjs`. State which engine you used, so the result is reproducible.

## How to turn a reference into a decision

**1. What is it for?** Audience, register, and the one thing the page has to achieve. A
reference chosen before that is a mood, not a decision.

**2. What is the composition doing?** Where does the eye land, how much space surrounds it,
how many things compete. Write it in a sentence before you write any CSS.

**3. What are the measurable choices?** Type sizes and the step between them, line length,
spacing tiers, the accent and how often it appears. These translate into tokens; the rest does
not.

**4. What is the tone?** Plain, editorial, technical, warm. This decides typeface and density,
and it should be defensible in one sentence.

**5. Build with the project's tokens**, not the reference's. If the project has none, propose
the pack's scale and say so.

## Anti-patterns

Copying a whole hero because it looked good in a different industry. Choosing "modern" as a
direction, which means nothing. Stacking three references into a page that reads as three
pages. Using a reference's exact accent on a brand that has its own. Treating a reference as
proof that a decision is right for this audience.

## Worked example

*"Can it look more like this?"* — with a screenshot of a dark, spacious site.

The weak response is to copy the layout: dark background, floating cards, gradient border.

The useful response reads the decisions: the page has one dominant element per screen, a
single accent used only on the primary action, and an enormous amount of space, which is what
makes it feel calm. Those are reproducible in the existing brand without adopting its
palette. The gradient border is decoration, and it can go.

Then measure: does the rebuilt page have the same hierarchy and space, or only the same
colours?
