---
name: wire-a-form
description: Use when a user asks for a contact form, a signup or newsletter form, a booking request, or says their form doesn't work — "my contact form doesn't send", "the form is broken", "I'm not getting the emails", "add a contact form", "collect emails", "let people get in touch". Covers the browser side, the endpoint, validation on both sides, spam, and what the notification must contain.
license: MIT
metadata:
  pack: agent-web-pack
  version: "0.1.0"
---

# Wire a form

"Add a contact form" is a front-end request that fails in the back end. Most broken forms on
the web have working markup and nowhere for the data to go, or an endpoint that returns 200
whatever happens.

## Find the actual failure first

If a form already exists, do not restyle it. Submit it and watch the network request: what
URL, what status, what body. Three failures cover almost everything.

**Nothing is sent.** The submit handler calls `preventDefault` and then does nothing, or the
form has no `action` and no handler. The button looks fine and posts nowhere.

**Something is sent and nothing happens.** The endpoint returns 200 for every case, including
failure, so the UI shows success while the message goes nowhere.

**Something throws.** The request fails, the promise rejects, and the catch block swallows it.
The person sees a spinner then the original form, with no explanation.

Name which one it is before writing code. Fixing the CSS of a form that posts nowhere is a
waste of the person's afternoon.

## Build order

**1. The endpoint.** A route that accepts the request, validates the input, sends the
notification, and returns a status that reflects what happened — 200 on success, 422 on
invalid input with the field errors, 429 when rate limited, 500 when the send fails. Never 200
on failure.

**2. Validation, both sides.** The browser validates for speed; the server validates because
the browser can be bypassed in about four seconds. Limit every field's length, check the
types, and reject unknown fields. Escape anything that lands in an email body or a database.

**3. States.** Idle, submitting, success, error with the person's data still in the fields.
Success replaces the form and says what happens next — who replies, roughly when, to which
address. Error says what went wrong and whether retrying will help.

**4. Labels.** Every field has a real `<label for>`. A placeholder is not a label: it
disappears on focus and isn't reliably announced. Use it for an example of the format.

**5. Spam.** A honeypot field plus a timing check stops most bots. Rate limit by IP. Reach for
a CAPTCHA only when abuse is real, because it taxes every honest person to stop a few bots.

**6. The email.** It has to be usable on a phone at a glance: the person's name and address, a
reply-to that actually replies, the message as plain text, the time, and every field value.
Not a JSON dump, and not a link that expires.

## What good looks like

Fewer fields than you think. One column. Validate on submit, not on every keystroke. Errors
next to the field and summarised at the top with links to each one. The first invalid field
takes focus on a failed submit. The submit button is a real `<button type="submit">` with a
pending state that is announced, not just a spinner.

Related fields that share a name — a set of radio buttons — go in a `<fieldset>` with a
`<legend>`, because otherwise a screen reader reads four options with no question.

## Worked example

*"My contact form doesn't send."*

The weak fix is to swap the `button` for `type="submit"` and remove the handler. Now it does a
full page POST to a static host and lands on a 405 page, which the owner reads as "still
broken" but differently.

What was actually wrong: the handler called `preventDefault`, posted to a URL that returns
404, and treated any resolved promise as success. The response body said "Not found" and the
UI said "Thanks, we'll be in touch."

The fix, in order: point the request at a real endpoint; make the UI read the status rather
than the promise; return 422 with field errors from the server; keep the typed values on
error; add the honeypot; then format the notification email.

## When to stop

Stop when you have submitted the form yourself, seen the success state, received the email,
and seen the failure path with a deliberately rejected value. "It should work now" is not a
test. If there's no endpoint you can reach, say so and leave the form in a clearly-labelled
non-working state rather than a convincing fake.
