# SEO standards

Constraints and reasoning only. Values live in `tokens/`.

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
Around 50 to 60 characters before search results truncate it.

**Policy.** One `<meta name="description">` per page, around 120 to 155 characters. It isn't a
ranking factor, but it is the pitch in the result, and a missing one means the search engine
writes it for you from whatever text it finds.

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

**Standard.** Do not index staging, preview or search-result pages. A staging site that gets
crawled competes with the real one for its own content.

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
The image is at least 1200 by 630 and isn't a logo on white, because it will be shown small.

**Heuristic.** The share image should make sense at 300 pixels wide, since that's roughly the
size it appears in most feeds.

## Crawling

**Policy.** `robots.txt` exists and points to the sitemap. `sitemap.xml` lists the canonical
URLs and nothing else.

**Policy.** Pages that should not appear in search results carry `noindex`, not a `robots.txt`
disallow. A disallowed page can still be indexed from links; a `noindex` page can't.

## Performance as SEO

**Policy.** Core Web Vitals are part of ranking. Largest Contentful Paint under 2.5 seconds,
Interaction to Next Paint under 200 milliseconds, Cumulative Layout Shift under 0.1.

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
