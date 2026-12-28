---
name: security
summary: Authorization, untrusted input and secrets for anything with a login, a payment or a public form.
assets: []
budgetBytes: 0
routes: []
reserved: true
---

# Security

## When to use

Anything that touches user input, authentication, persistence, file I/O,
cryptography or access control — including every public form, which is the
most attacked endpoint on most small sites.

## What to load

- `security-guidance` while building; `code-review-security`,
  `web-security-review`, `api-security-review`, `secrets-scan` or
  `sca-audit` when the matching surface exists.
- `standards/forms.md` server-side section for the form case.

## What to check

- Server-side, per-resource authorization on every resource; the negative test
  written (a foreign user gets 403/404).
- Never trust client-supplied ids, roles, prices, permissions or URLs; model
  and retrieved content is untrusted input too.
- Secrets only in server-side environments — never in source, logs, errors or
  client bundles; `.env` never read into context.
- Least privilege: scoped tool and MCP permissions; service-role keys never
  reach a browser; rate limiting on expensive endpoints.
- Cookie auth carries CSRF protection; uploads validated; no raw exception
  text reaches a person.
- Run `standards/security-checklist.md` (the 14 hacker items) before declaring
  done; each item gets a defence or an explicit 'not applicable' with a reason.

## Failure modes

- Hiding a button and calling it authorization.
- A broad `catch {}` that hides the real failure from both the user and the log.
- A lint run reported as an audit; findings without severity, evidence and
  remediation.
- Shipping a feature that passed every green check and was never reviewed for
  what an attacker can post to it.
