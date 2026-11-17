# SEO standards

Constraints and reasoning only. Token values live in `tokens/`; thresholds the checker reads live in `rulesets/`.

- **Standard** — external requirement or a platform policy that gets pages penalised.
- **Policy** — our rule.
- **Heuristic** — a good default with exceptions.

---

## The one rule that matters

**Policy.** A page earns its ranking from what it says and who links to it. Everything in
this file is about not throwing that away through carelessness. None of it is a substitute
for having something worth finding.

## Titles and descriptions

**Policy.** One `<title>` per page, unique across the site, describing that specific page.
Around 50 to 60 characters keeps it readable on a phone, but there is no fixed limit: search
engines truncate to the width of the result, so the characters that survive depend on the
device. Our measurement fails below 20 or above 65 characters; treat that as the sanity range
and 50–60 as the target. The borrowed `seo` skill is right that 50–60 is a linting proxy rather than
a quality bar — the checker's band is deliberately wider, and neither number decides ranking. Front-load the meaning rather than counting characters.

**Policy.** One `<meta name="description">` per page, around 120 to 155 characters, again as a
readability guide rather than a limit. The measurement fails below 70 or above 165. It is the pitch under the result when it's used at all.
Google doesn't document it as a ranking signal, and it replaces a missing or useless one with
text lifted from the page.

**Heuristic.** Lead with what the page offers, not the brand. "Invoice software for
freelancers" beats "Home | InvoiceFlow".

## Structure

**Policy.** Exactly one `<h1>`, and it says what the page is. Headings then descend without
skipping levels — h2 for sections, h3 for subsections. A page whose headings are all h2
because the h1 looked too big has a styling problem, not a structure problem.

**Policy.** Landmarks: one `<main>`, a `<nav>` for navigation, `<header>` and `<footer>`.
Search engines and screen readers use the same map.

**Policy.** Links describe their destination. "Read the pricing guide" beats "click here",
which tells a crawler and a screen-reader user nothing.

## Canonicals and duplication

**Policy.** Every indexable page declares a canonical URL. Where the same content is reachable
at several addresses — with and without `www`, with tracking parameters, with a trailing
slash — one canonical wins.

**Policy.** Keep staging, preview and internal search-result pages out of the index. This is
guidance rather than a policed requirement: a crawled staging site mostly competes with the
real one for selection, and the fix is a `noindex` on the staging host.

## Structured data

**Standard.** Structured data must describe content that is actually on the page. Marking up
a rating, a price or a stock status that a visitor can't see is a policy violation that gets
rich results removed, not a clever optimisation.

**Policy.** Use the type that fits — `Organization` and `WebSite` on the home page,
`Article` on posts, `Product` on products, `FAQPage` only where the questions are visible and
answered on the page.

**Policy.** Validate the output. A malformed block is worse than no block.

## Sharing

**Policy.** Every page has Open Graph title, description and image, and a Twitter card type.
Our default image size is 1200 by 630 — that is our choice, not a platform minimum, and it
isn't a logo on white, because it will be shown small.

**Heuristic.** The share image should make sense at 300 pixels wide, since that's roughly the
size it appears in most feeds.

## Crawling

**Policy.** `robots.txt` exists and points to the sitemap. `sitemap.xml` lists the canonical
URLs and nothing else.

**Policy.** Pages that should not appear in search results carry `noindex`, not a `robots.txt`
disallow. A disallowed page can still be indexed from links; a `noindex` page can't.

## Performance as SEO

**Policy.** Core Web Vitals are part of ranking. Largest Contentful Paint 2.5 seconds or less,
Interaction to Next Paint 200 milliseconds or less, Cumulative Layout Shift 0.1 or less —
measured at the 75th percentile of real visits, not on one fast laptop.

**Policy.** Images are sized, compressed and lazy-loaded below the fold; fonts are limited to
the weights actually used. Most of a slow page is usually one of those two.

## Worked example

*"How do I rank on Google?"*

The weak fix is to stuff keywords into the meta description and add a sitemap.

What actually matters, in order: a page that answers a specific question better than the
alternatives; a title and description that describe it accurately; one h1 and headings that
match the sections; fast loading; and internal links from other pages on the same site. Then
the plumbing — canonical, sitemap, robots, structured data that matches the visible content.

A site that is fast, clear and specific outranks a site with better metadata almost every
time, and the metadata is the part that takes an hour rather than a quarter.
