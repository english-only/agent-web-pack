---
name: backend
summary: The endpoints and data paths behind a page — forms that deliver, validation, persistence boundaries.
assets: []
budgetBytes: 0
routes:
  - form-broken
  - writing-code
---

# Backend

## When to use

The request is about how the site behaves when data moves: "my contact form
doesn't work", "the form doesn't send", "add a contact form", or any change
that writes to a database, sends email or accepts input.

## What to load

- `form-ux-skill` for the form itself, `wire-a-form` for getting the data out,
  then `standards/forms.md`; `karpathy-guidelines` before any non-trivial code
  change.
- The project's own conventions: read its instruction files, validator and
  existing endpoints before writing anything new.

## What to check

- The endpoint contract: explicit status codes, an error shape, and a failure
  that is never a 200.
- Validation on both sides — the client as a courtesy, the server as the rule;
  every value length-limited and type-checked at the boundary.
- Anything that reaches an email body or a database is escaped; rate limit by
  IP and session on public, unauthenticated input.
- Deliver mail through a maintained library or provider, never hand-rolled
  SMTP; the owner's notification readable on a phone at a glance.
- Exercise the form: `npm run check:form` on borrowed samples, or drive the
  real endpoint and read the status and body.

## Failure modes

- An endpoint that returns 200 regardless; a UI that swallows the real failure
  behind a spinner.
- Clearing the form on error; "invalid input" as an error message.
- Client-only validation as the security boundary.
- Logging submitted content instead of rejections.
- A spinner added before the request is visible and the endpoint fixed.
