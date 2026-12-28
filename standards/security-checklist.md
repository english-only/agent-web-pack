# Security checklist: what a hacker will try

Defend against all of these before declaring a web app done. Each item is an attack the
happy path will not surface.

- **Script injection in usernames** — injecting script tags through profile fields.
- **Manipulating account IDs in URLs** — changing IDs to access other accounts.
- **Navigating to /admin** — unprotected admin routes.
- **Exposed API keys** — keys visible in browser sources.
- **Prompt-injecting an AI support assistant** — tricking the bot into leaking or acting.
- **Setting role to admin at signup** — sending role=admin during registration.
- **Editing displayed prices** — changing prices client-side before checkout.
- **Faking payment status via API** — calling the API to mark orders paid.
- **Redeeming coupons repeatedly** — reusing one-time coupons.
- **Ordering negative quantities** — submitting negative amounts for credit.
- **Guessing login codes** — brute-forcing short verification codes.
- **SQL injection in search** — injecting SQL through search inputs.
- **Leaked .env secrets from Git** — secrets committed to repositories.
- **Uploading non-image files** — e.g. selfie.jpg.php disguised as an image.

See `DOMAINS/security.md` for the authorization, input, and secrets rules these items
implement, and `standards/forms.md` for the form-specific server-side rules.
