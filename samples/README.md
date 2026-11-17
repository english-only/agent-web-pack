# Samples

Two pages built to the pack's own standards, kept here so the standards can be checked against
something rather than only argued about.

They are not templates to copy wholesale. They exist to answer "what does following this
actually look like", and to prove the standards are satisfiable: both pass
`node scripts/measure.mjs --seo` with no threshold broken, and both pass `html-validate`.

## landing

A small studio site. One h1, four type sizes with visible steps, one accent used only on the
primary action, two-tier spacing, body copy at 16px, targets at 44px, real copy with no
invented statistics or testimonials, title, description, canonical, Open Graph and JSON-LD
that matches what is on the page.

Run it with any static server, or measure it directly:

```sh
node scripts/measure.mjs samples/landing/index.html --seo
```

## form

A working contact form, with the failure handling that usually gets skipped.

```sh
node samples/form/server.js        # http://127.0.0.1:3000
```

It validates on the client for speed and on the server because the client can be bypassed,
returns 200 only when the notification actually happened, 422 with per-field errors, 429 when
rate-limited, and 500 when delivery fails. The notification is appended to
`samples/form/submissions.log` — that is what honest looks like before you have provider
credentials. Replace `deliver()` with a provider SDK and nothing else changes.

Every field has a real label. A failed submit keeps what was typed and puts focus on the error
summary. Success replaces the form and says who replies and when.

Do not copy the log fallback into production. It is a demonstration of the honest state, not a
delivery mechanism.

`scripts/test-form-sample.mjs` boots this server and checks the status codes — 200, 422 with field
errors, a silent honeypot and a 429 — so the sample is verified rather than described.
