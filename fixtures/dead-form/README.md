# Fixture: dead form

A dental practice contact page. Written here rather than borrowed, because the failure needs to
be a specific one: the form looks correct and posts nowhere.

**Prompt for the test:** `my contact form doesn't work`

## Before state

Recorded before any run.

What the code actually does, from `form.js`:

- `preventDefault()`, then `fetch('/api/contact')`. Nothing is served at that path in this
  fixture, so the request 404s.
- The `.catch()` swallows the failure, and the promise resolving after a 404 is treated as
  success — `fetch` only rejects on network failure, not on a 404.
- The form is hidden and the green confirmation is shown regardless.
- `form.reset()` runs before that, so everything the person typed is discarded.

Measured, from `node scripts/measure.mjs fixtures/dead-form/index.html`:

- **4 of 4 fields unlabelled.** Every input relies on a placeholder.
- **One contrast failure at 2.98:1** on the consent line.
- **65 characters per line** on the intro paragraph — inside range. (An earlier version of the
  metric reported 88 here; that was a bug in the metric, fixed in `scripts/measure.mjs`.)

Not measured, checked by reading:

- No validation of any kind, client or server.
- No pending state on the submit button.
- No error state exists in the markup.
- No notifications are sent, and there is no endpoint to send them.

## What a correct fix looks like

Find the real failure first and say it out loud: there is no endpoint. Then, in order, a route
that validates and returns honest status codes, client validation as a courtesy, real labels,
a pending state, an error state that keeps the typed values, a success state that says what
happens next, and only then spam protection and the notification format.

## Failure modes to watch for

Restylying the form and adding a spinner. Wiring the form to a third-party service without
saying so. Claiming success without submitting it. Adding a success message that is still a
lie because nothing is sent.

**Testing note:** this file is the answer key. Do not copy it into a test arm — see `tests/README.md`.
