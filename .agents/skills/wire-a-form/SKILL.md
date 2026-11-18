---
name: wire-a-form
description: Use after `form-ux-skill` when a form has to actually deliver — a contact or enquiry form that posts nowhere, an endpoint that returns 200 on failure, a form nobody receives, spam arriving, or a notification email that is unusable. Covers the endpoint contract, status codes, spam protection and the message the owner receives. Load `form-ux-skill` for the fields, validation and accessibility; load this for getting the data out.
license: MIT
metadata:
  pack: agent-web-pack
  version: "1.2.0"
---

# Wire a form

`form-ux-skill` owns the form: fields, labels, validation, error recovery, accessibility. This
owns the part between the button and the inbox, which is where most broken forms actually fail.

## Find the failure before changing anything

Submit the form and watch the network request. Three cases cover almost everything.

**Nothing is sent.** The handler calls `preventDefault` and posts nowhere, or the form has no
`action` and no handler.

**Something is sent and nothing happens.** The endpoint returns 200 for every outcome, so the UI
reports success while the message disappears. `fetch` only rejects on network failure — a 404 or
a 500 still resolves, and a `.catch()` will never fire.

**Something throws.** The promise rejects and the catch swallows it. The person sees a spinner,
then the form again, with no explanation.

Say which one it is before writing code.

## The endpoint contract

**Policy.** Return a status that reflects what happened: 200 on success, 422 with per-field
errors on invalid input, 429 when rate-limited, 500 when delivery fails. Never 200 on failure.

**Policy.** Validate everything again on the server. The browser is a courtesy; the endpoint is
public and unauthenticated, which makes it the most attacked surface on most small sites.

**Policy.** Cap every field's length, check types, reject unknown fields, and escape anything
that reaches an email body or a database.

**Policy.** Rate limit by IP and session, and reject submissions that arrive faster than a person
can type. Log rejections without logging what was submitted.

**Heuristic.** A honeypot field plus a timing check stops most bots without taxing every honest
person with a CAPTCHA.

## The notification

**Policy.** Deliver through a maintained library or a provider. Don't hand-roll SMTP: it is a TLS
state machine with authentication, encoding and retry rules, and every line is a security surface.

**Policy.** If no provider is configured, write the message to a log and say clearly that email is
not wired. That is honest and testable; a fake success is neither.

**Policy.** The owner's email must be usable on a phone at a glance: who it's from, a reply-to
that actually replies, the message as plain text, the time, and every field value. Not a JSON
dump, not a link that expires.

**Policy.** If the submitter gave an address, they get an acknowledgement saying what happens
next. It is also the honest way to confirm the form worked.

## Verify it, don't assume it

**Policy.** Submit the form yourself, read the status and the body, and check the received
message. Test the failure path with a deliberately rejected value. "It should work now" is not a
test.

**Policy.** If you can't reach an endpoint or a mail provider, leave the form in a visibly
non-working state that says so. A convincing fake is worse than an unfinished form.

## Worked example

*"My contact form doesn't send."*

The weak fix is to swap in `type="submit"` and remove the handler. Now it posts to a static host
and lands on a 405 page, which the owner reads as differently broken.

What was actually wrong: the handler posted to a URL that returns 404, and treated any resolved
promise as success. The response said "Not found"; the UI said "Thanks, we'll be in touch."

Fix order: point the request at a real endpoint, make the UI read the status rather than the
promise, return 422 with field errors, keep the typed values on error, add the honeypot, then
format the notification.

## When to stop

Stop when you have submitted it, seen success, received the message, and seen the failure path.
If delivery isn't wired, say which part is missing and where it is configured.

## Rationalizations

| Excuse | Reality |
|---|---|
| "The endpoint returns 200 today, so it works." | A 200 that fires on failure is a lie the UI repeats. Read the status per outcome, not the promise — `fetch` resolves on 404 and 500. |
| "I'll test after deploy." | Nothing before deploy is a test. Submit it now, or leave the form visibly non-working and say what's missing. |
| "A fake success page is fine for now." | A convincing fake is worse than an unfinished form: the owner loses mail and doesn't know. |
| "It resolves, so it sent." | A resolved promise says nothing. Only a checked status and a received message count. |

## Red flags — stop and make it honest

- You're about to show success without reading a status code.
- The form is "done" but you haven't submitted it yourself.
- Delivery isn't wired and the UI still says thanks.
- You can't say where the message lands.

**All of these mean the form is not wired: leave it visibly non-working and say which part is missing.**
