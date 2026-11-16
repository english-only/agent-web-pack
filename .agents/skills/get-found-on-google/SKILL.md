---
name: get-found-on-google
description: Use when a user asks about search visibility or how their site looks when shared — "help me rank on Google", "SEO", "nobody can find my site", "the page title is wrong", "the link preview looks bad on WhatsApp / Twitter / LinkedIn", "add meta tags", "do I need a sitemap". Covers titles, descriptions, heading structure, canonicals, share cards, structured data and the basics that actually move ranking.
license: MIT
metadata:
  pack: agent-web-pack
  version: "1.0.0"
---

# Get found on Google

The plumbing in this skill takes an hour, is mostly checkable, and none of it beats a page
that answers a question nobody else answers well. Do the plumbing, then be honest that it
isn't the ranking.

## What actually ranks

In rough order of weight: the page answers a specific query better than what's already there;
other sites link to it; it loads fast; the structure is clear enough to understand. Everything
below is the structure and speed part. Nobody ranks because of a meta description.

## Do these, in order

**1. The title.** One `<title>` per page, unique across the site, 50 to 60 characters, leading
with what the page offers rather than the brand. "Invoice software for freelancers" beats
"Home | InvoiceFlow".

**2. The description.** One per page, 120 to 155 characters. It isn't a ranking factor, it's
the pitch under the result. Missing means Google writes one for you from whatever text it
finds, usually badly.

**3. Headings.** Exactly one `<h1>` that says what the page is. Then h2s for sections, h3s
inside them, no skipped levels. If the h1 was demoted because it looked too big, that's a
styling problem wearing a structure problem's clothes.

**4. The canonical.** Every indexable page declares its canonical URL, so `www` and non-`www`,
trailing slashes and tracking parameters don't compete with each other.

**5. Share cards.** Open Graph title, description and image, plus a Twitter card type. The
image is 1200 by 630 and readable at 300 pixels wide, because that's the size it's shown at in
a feed.

**6. Structured data.** Only what's visible on the page. Marking up a rating, price or stock
status a visitor can't see is a policy violation that gets rich results removed. Use
`Organization` and `WebSite` on the home page, `Article` for posts, `Product` for products,
`FAQPage` only when the questions and answers are on the page.

**7. Crawling.** `robots.txt` present and pointing at `sitemap.xml`; the sitemap lists canonical
URLs only; anything that shouldn't be indexed carries `noindex` rather than a `robots.txt`
disallow, because a disallowed page can still be indexed from links.

**8. Speed.** Largest Contentful Paint under 2.5s, Interaction to Next Paint under 200ms,
Cumulative Layout Shift under 0.1. Usually it's images without dimensions, images far too
large, or a font weight nobody uses.

## Check your work

You can verify most of this without a third-party tool:

```
node scripts/measure.mjs <url|file> --seo   # title, description, canonical, OG, Twitter card
node scripts/measure.mjs <url|file>         # one h1, heading order, placeholder content
curl -s <url>/robots.txt                    # exists, points at the sitemap
curl -s <url>/sitemap.xml                   # canonical URLs only
```

Then open the page, view source, and read the head. If you can't explain each tag, it's
probably wrong.

## Worked example

*"Help me rank on Google."*

The weak fix is keyword-stuffing the meta description and generating a sitemap.

What was actually wrong: every page had the same title, "Home | Blue Star"; the h1 was the
company name on all seven pages; the site took four seconds to show a hero image; and there
were no internal links between the service pages.

The fix, in order: a distinct title and description per page, derived from what each page is
for; one h1 per page saying what that page offers; the hero image compressed and given
dimensions; internal links from the home page to each service with descriptive text; then
canonical, sitemap and share cards.

The sitemap was the last thing done and the least important, which is the opposite of where
most people start.

## When to stop

Stop when every page has a unique title and one honest h1, the share card renders, the
sitemap matches the canonical URLs, and you've measured the load. Say plainly that ranking
also depends on links and content you can't generate from here.
