# Task types

Constraints and reasoning only. Token values live in `tokens/`; thresholds the checker reads live in `rulesets/`; the machine-readable declarations live in `standards/task-types.json` (validated by `node scripts/check-task-types.mjs`).

---

## The one rule that matters

**Policy.** "The industry standard" differs by what is being built. From the request, pick **ONE** task type below and follow its column: apply every mandatory category, treat the optional ones as opt-in, and check and fix the most-missed list **first** — that is the order. Loading a second type's column means the request genuinely spans two (e.g. a conference with ticketing takes e-commerce's bar for the checkout). Categories are the ten fixed ids used by the schema: `art`, `layout`, `type`, `motion`, `a11y`, `perf`, `seo`, `security`, `trust`, `code`.

## marketing — marketing site / landing page

**When.** "Build me a landing page", "a website for my business", "a page for the launch", "a site that sells it".

- **Mandatory:** art, layout, type, motion, a11y, perf, seo, trust, code.
- **Optional:** security — headers only (CSP, HSTS); there is no login surface to harden.
- **Most missed:** 1) real proof — testimonials, names, user counts that trace to an owner-supplied source; 2) the LCP image lazy-loaded, which pushes LCP past the p75 threshold; 3) the primary CTA below the fold on mobile.

**Must not.** Ship invented testimonials, customer names or counters that animate up on load — the anti-fabrication rules apply at full force here. Ship a hero image without explicit dimensions and high fetch priority.

## portfolio — portfolio / personal work site

**When.** "A portfolio site", "show my work", "a personal site to get clients".

- **Mandatory:** art, layout, type, motion, a11y, perf, code.
- **Optional:** seo (light — indexable, no content-marketing push), security, trust.
- **Most missed:** 1) case-study substance — decisions, process and outcomes, not thumbnail grids; 2) alt text on the work images; 3) no contact path anywhere.

**Must not.** Present the work as an image carousel with no text a stranger (or screen reader) can follow. Bury contact behind a form that does not send — a portfolio with no reachable human fails its one job.

## docs — documentation site

**When.** "Documentation site", "docs for the API", "a knowledge base", "a handbook".

- **Mandatory:** layout, type, a11y, perf, seo, code.
- **Optional:** art (light — type-led, no art-direction exercise), motion (light — nothing decorative).
- **Most missed:** 1) search; 2) keyboard operability of code blocks — copy buttons reachable, no focus traps; 3) heading and sidebar a11y plus stable anchors.

**Must not.** Build a sidebar or table of contents that is not keyboard-navigable. Leave headings auto-generated and unnamed — the anchor and the outline are the navigation.

## ecommerce — online store

**When.** "Online store", "sell products", "shop with a checkout".

- **Mandatory:** all ten categories.
- **Optional:** none — money and personal data raise every bar at once.
- **Most missed:** 1) Product schema — price, availability, reviews in JSON-LD; 2) checkout a11y and error states; 3) consent before analytics and ad tags fire.

**Must not.** Fire measurement or ad tags before consent is recorded. Trust a client-supplied price: totals are validated server-side or the store is broken by design.

## webapp — web app / dashboard

**When.** "Dashboard", "admin panel", "an app where users log in".

- **Mandatory:** layout, type, a11y, perf, security, code.
- **Optional:** art (light), motion (light).
- **Most missed:** 1) empty, loading and error states for every data view; 2) keyboard operability in menus; 3) focus trap and focus return in dialogs.

**Must not.** Optimise a login-gated app for SEO — it is noindexed, not optimised. Leave a modal that never returns focus to its opener, or a menu a keyboard user cannot open, move in, and close.

## blog — blog / content site

**When.** "A blog", "articles", "a place to publish writing".

- **Mandatory:** type, a11y, perf, seo, code.
- **Optional:** art (light), motion (light).
- **Most missed:** 1) RSS and author/date metadata; 2) per-post OG images; 3) CLS from embeds.

**Must not.** Ship a post without a date or an author. Let an embed resize the page after load — CLS from embeds is the classic blog regression.

## local-business — local business site

**When.** "A site for my restaurant / shop / clinic", "so people find us on the map".

- **Mandatory:** a11y, perf, seo, trust, code.
- **Optional:** art (light), motion (light).
- **Most missed:** 1) LocalBusiness schema plus NAP — name, address, phone identical everywhere; 2) opening hours; 3) a `tel:` link and location pages.

**Must not.** Put the phone number only inside an image. Let hours go stale after a holiday — wrong hours are a worse failure than no hours section.

## event — event / conference site

**When.** "Conference site", "event page", "schedule for the day".

- **Mandatory:** layout, type, a11y, perf, seo, trust, code.
- **Optional:** security — no auth surface unless ticketing is in scope (then e-commerce's bar applies to that flow).
- **Most missed:** 1) schedule a11y and timezone clarity; 2) add-to-calendar; 3) archiving the site after the date.

**Must not.** Render the schedule as a desktop table that breaks on mobile with no timezone stated. Leave a countdown ticking after the event instead of archiving.

## Citable thresholds vs craft conventions

Only the numbers below are citable standards — everything else in the type columns is craft, labelled as such.

**Citable thresholds:**

- **Core Web Vitals at p75:** LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Only ~45% of mobile pages pass all three.
- **WCAG 2.2 AA floor**, including the 2.2 additions: 2.4.11 focus not obscured, 2.5.7 dragging, 2.5.8 target size 24 px, 3.2.6 consistent help, 3.3.7 redundant entry, 3.3.8 accessible auth. 4.1.1 parsing is removed — do not cite it.
- **Page weight:** median mobile home page is 2,559 KB, fonts 122 KB (Web Almanac). Beat the median, don't match it.
- **CSP** on only 21.9% of mobile pages; **OWASP ASVS L2** for anything with a login or payment, L1 for static marketing.
- **Automated a11y tools** catch under 50% of real issues. A green axe run is not conformance.

**Craft conventions, not standards:** 1.25+ type ratios, "one accent", 12-column grids, 44 px tap targets (stricter than WCAG's 24 px), JS-KB budgets. They are defensible taste — say "policy" or "heuristic" when citing them, never "the standard says". Only the numbers above are citable. Library choices and their weight discipline are pack policy for the same reason — `standards/libraries.md`.
