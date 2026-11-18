# Website scope charter

This pack is for websites: pages, front-end, middle-end request handling and integrations, and the
quality of what a person sees and uses. It is not a framework for application-scale backend systems,
and it does not claim to be. Row 2 of `DECISIONS.md` settled the boundary; this file states what
that means in practice.

## What this pack governs

- **Content and meaning.** A page has a claim, proof that earns it, and honest copy. Placeholder and
  invented material are faults, not design opportunities.
- **Structure and presentation.** Layout, type, spacing, colour, motion, states and responsive
  behaviour, expressed through the project's own tokens and conventions first.
- **Middle-end, at website depth.** Route handlers, form endpoints, server actions and edge
  functions where a website needs them, plus integrations such as email, payments, analytics, CMS
  and auth providers. The concern is getting a request in, validated, authorised where relevant, and
  delivered to the right place.
- **Quality that can be checked.** Accessibility, performance, SEO and visual correctness, measured
  against the thresholds in `rulesets/` and the instruments in `scripts/`.

## What it does not govern

Databases and schema design as a product domain, background job systems, queues, multi-service
architecture, deployment platforms, domains, payments compliance, account systems, and anything
whose correct answer depends on a business's infrastructure rather than a page. When work crosses
that line, the pack names the boundary and falls back to the project's conventions.

## How it judges work

A change is judged on three things, in this order: the opinion that applies (a standard), the
procedure followed (a skill or the map), and the evidence (a check that ran and whose output was
read). A claim without the third is unverified, and the pack treats it as such.

Broken thresholds and failed measurements **block a claim of done**. They do not, by default, block
an edit in progress: an agent may need several passes to bring a page across a line, and stopping at
the first red reading produces half-finished work. The distinction is deliberate — the gate is on
what is reported as finished, not on each intermediate step.

## How it stays current

Borrowed material is pinned and attributed in `THIRD-PARTY.md`. `npm run check:drift` reports when a
pin is behind upstream; updating a pin is a human-reviewed change, not an automatic one. The pack is
allowed to shrink: when a better permissive upstream states a policy we wrote, we replace our copy
and record the reason.
