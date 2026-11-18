# Content standards

What a page has to say before its design matters. Constraints and reasoning only; concrete
values live in `tokens/`.

Labelled so nobody mistakes a house preference for a requirement:

- **Standard** — an external requirement. Failing it is a defect.
- **Policy** — our rule.
- **Heuristic** — a good default with legitimate exceptions.

---

## The claim

**Policy.** Every page answers three questions above the fold: what this is, who it's for,
and what to do next. If a stranger can't answer all three in a few seconds, the page has no
claim yet.

**Policy.** The headline names the offer, not the product and not the technology. "Invoices
that reconcile themselves" beats "InvoiceFlow" beats "Built with Next.js".

**Policy.** One claim per section. A section making three points is three sections or one
too many.

**Heuristic.** Specific beats clever. A number, a place, a name or a time will outperform an
adjective almost every time.

## Placeholder tells

**Policy.** Any of these means the page has not been written yet, and no amount of layout
will change that.

The framework in the body copy — a paragraph explaining Tailwind, React or the template's
own features. Lorem ipsum or any language that isn't the audience's. "Awesome Project 1",
"John Doe", "Your Name", "example.com", "company name". The same case study or testimonial
repeated. Stats at zero. "24/7 support" with no channel behind it. Stock portraits presented
as the team.

**Policy.** Find these before styling anything. Restyling a placeholder page is the single
most reliable way to make an unfinished page look finished, and that's worse for the reader
than leaving it obviously raw.

## Proof

**Policy.** Numbers must be real, current and attributable. If you can't say where a number
came from, delete the number.

**Policy.** A testimonial needs a person, a role and something only that person would say.
A quote that could have been written by anyone is decoration.

**Policy.** Customer logos need permission before they appear. A logo wall is a claim about a
relationship, and an untrue one is a legal problem, not a design problem.

**Standard.** Do not invent reviews, ratings or endorsements. Inventing social proof is
deceptive in most jurisdictions, not merely tacky.

**Policy.** When there is no proof yet, say less. A page with three honest sentences beats a
page with a proof section full of nothing.

## When the content is missing

**Policy.** Ask once, in plain language, and offer a default in the same breath. "I can't
tell what this sells — shall I write a placeholder claim you replace later, or do you want to
give me the real one?"

**Policy.** If no answer comes, take the safest reversible option: write clearly-labelled
placeholder copy, or remove the section. Never invent a fact, a customer or a number.

**Policy.** Mark anything provisional in the page itself, not only in the chat. A comment in
the markup is not enough; the person reviewing the page is looking at the page.

## The done gate

**Policy.** The placeholder tells and the invented proof above are faults to fix, not a style
to preserve. A redesign may not be claimed done while either remains. Restyling is not
fixing: it makes the fault harder to see, and "out of redesign scope" does not make a fake
proof go away.

**Policy.** Only one thing closes the fault: the person's explicit decision to keep the copy
as it is. Record the decision as a declined failure and still show it. The page stays
visibly unproven; it never becomes quietly decorated.

`AGENTS.md` carries this rule in the always-loaded map. This section is where the redesign
route reads it, not a second authority.

## Voice

Wording is owned by the `wensity-ui-copy` skill — voice, microcopy, errors, empty states,
buttons. This file owns the claim and the proof: what the page is allowed to assert, and what
counts as evidence for it. Load both when rewriting a page; don't restate one inside the other.

## Worked example

*Before:* "Blue Star Landing Page" over "TailwindCSS is an open-source CSS framework",
followed by zero clients, zero projects and six case studies called "Awesome Project 1".

*After, with nothing invented:* "Landing pages for studios that don't have a designer" over
"Three sections, real copy, deployed in a day. No template look." The stats band is gone, not
filled. One case study is described in a sentence, or the section is removed. The team
section goes until there is a team.

Shorter, smaller, and true. That reads as a company. The old page read as a template,
because it was one.
