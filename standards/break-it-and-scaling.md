# Break-it testing and scaling

Two checklists: a failure-mode test matrix (§6) and a scaling path to 1,000+ users (§5).
Run the break-it checklist before declaring a web app done; use the scaling checklist when
a vibe-coded app needs to carry real traffic.

## §6 Break-it testing checklist

Test every app against all of these before launch. Each item is a failure mode the happy
path will not catch.

- Go back during checkout.
- Emoji-only username.
- Paste a 5,000-word bio.
- Upload in airplane mode.
- Rotate the phone mid-flow.
- Set system text size to huge.
- Enable dark mode.
- Tap sign up / submit twice.
- Leave email / required fields blank.
- Use a single-space password.
- Unfold a foldable phone / resize screen mid-use.
- Deny camera and other permissions.
- Sign in with Apple while hiding email.
- Quit onboarding mid-flow and return.
- Change time zone, e.g. to Tokyo.
- Switch phone language to Arabic (RTL).
- Throttle to slow data.
- Delete account, then re-sign up with same email.
- Log in on two phones simultaneously.

## §5 Scaling a vibe-coded app to 1,000+ users

- **Caching.** Use Redis to cache expensive queries instead of recalculating.
- **Asynchronous background jobs.** Move AI responses, emails, and document parsing to a
  job queue.
- **Database indexes.** Add proper Postgres indexes so queries access a few blocks, not the
  whole table.
- **Load testing.** Use Locust to simulate thousands of users before launch and find
  breaking points.
- **Horizontal scaling.** Run multiple backend instances on AWS ECS or Kubernetes behind a
  load balancer.

## How to use

- **Break-it:** run the matrix, record which items pass and which fail, fix the failures,
  re-run. A failure here is a stop — do not declare done. See `standards/verification.md`.
- **Scaling:** triage the five items against the current project the same way as
  `standards/backend-distributed.md` (inventory → classify → rank by gain/effort →
  implement → report). A static site needs none of them; a form-backed app usually needs
  indexes and rate limiting at most.
