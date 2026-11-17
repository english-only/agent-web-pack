# Form standards

Constraints and reasoning only. Token values live in `tokens/`; thresholds the checker reads live in `rulesets/`.

- **Standard** — external requirement.
- **Policy** — our rule.
- **Heuristic** — a good default with exceptions.

---

## The one rule that matters

**Policy.** A form is finished when a stranger can submit it, get a clear result, and know
what happens next. "The button calls a function" is not finished.

## Labels and fields

**Standard.** Every input has a programmatically associated label: a `<label for>`, a wrapping
`<label>`, or `aria-labelledby`. The association is required by 1.3.1 and the accessible name
by 4.1.2; 3.3.2 covers the visible label and instructions, not the markup that ties them
together.

**Standard.** Errors are identified in text, explained to the person, and tied to the field
(3.3.1 and 3.3.3).

**Policy.** A placeholder is not a label. It disappears on focus, it isn't read reliably by
screen readers, and it can't be styled as instructions. Use it for an example of the format,
never for the name of the field.

**Policy.** Ask for the fewest fields that will do the job. Every field costs completions, and
most forms ask for something they never use.

**Heuristic.** One column. Multi-column forms look tidy and get filled in wrong.

## Validation

**Policy.** Validate on submit or on blur, never on every keystroke. Blur is not typing: a field
can be checked once the person leaves it, which is what the borrowed `form-ux-skill` recommends.
Validating as they type shows a dozen "invalid" states before the local part of an email address
is finished.

**Policy.** Errors are announced, tied to the field, and say how to fix it. "Invalid input"
is not an error message; "Enter a phone number with at least 8 digits" is.

**Standard.** If a field is required, say so in text or with a required marker that is
programmatically exposed — not only by colour (1.4.1, 3.3.2).

**Policy.** After a failed submit, keep everything the person typed. Clearing a form on error
is the fastest way to lose them.

**Policy.** On success, replace the form with a confirmation and say what happens next: who
replies, roughly when, and to which address.

## Server side

**Policy.** Client validation is a courtesy. The endpoint validates everything again, because
anyone can post to it directly.

**Policy.** Every value is length-limited and type-checked at the boundary, and anything that
reaches an email body or a database is escaped. A contact form is a public, unauthenticated
input, which makes it the most attacked endpoint on most small sites.

**Policy.** Rate limit by IP and by session, and reject submissions that arrive faster than a
human can type. Log rejections without logging the submitted content.

**Heuristic.** A honeypot field plus a timing check stops most bots without a CAPTCHA. Reach
for a CAPTCHA only when abuse is real, because it costs every honest user.

## The notification

**Policy.** Deliver mail through a maintained library or a transactional email provider. Don't
hand-roll an SMTP client: it is a state machine with TLS, authentication, encoding and retry
rules, and every line of it is a security surface nobody asked for. If no provider is
available, write the notification to a log and say clearly that email is not wired — that is
honest and testable, and a 250-line SMTP implementation is neither.

**Policy.** The email the site owner receives must be usable on a phone, at a glance. That
means: who it's from, a reply-to address that actually replies, the message body as plain
text, the time it arrived, and every field value. Not a JSON dump, not a link that expires.

**Policy.** The person who submitted gets an acknowledgement if they gave an address, and it
says what happens next. It is also the honest way to confirm the form worked.

## Accessibility

**Policy.** Group related fields with `<fieldset>` and `<legend>` when the group has a name —
a set of radio buttons is the common case.

**Policy.** The error summary at the top of the form is a link to each failing field, and the
first invalid field takes focus.

**Policy.** The form is fully operable by keyboard, including the submit button, and the
submit button shows a pending state that is announced, not just a spinner.

## Worked example

*"My contact form doesn't work."*

The weak fix is to remove the `preventDefault` and let the form post. It navigates to a JSON
response, and the person leaves an empty page.

What's actually wrong is usually one of three things: no endpoint, an endpoint that returns
200 regardless, or an endpoint that throws and the UI swallows it. The fix order is to make
the request visible first — log the status and the body, and show the real failure in the UI —
then fix the endpoint, then add validation on both sides, then the acknowledgement, then the
spam guard. Adding a spinner before any of that just hides the same bug more attractively.
