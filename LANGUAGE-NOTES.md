# Language Notes — how vibe coders actually phrase requests

Collected from public prompt guides, builder blogs and community threads (Nov 2026).
Used to write the pack's index: entries match the user's words, then translate them into a
named direction.

## The dominant tone

- Imperative, first person, present tense. "Make it…", "Add…", "Fix…", "Change…".
- Adjectives instead of requirements: professional, modern, clean, premium, sleek, nicer.
- No technical nouns. No component names, no framework names, no layout terms.
- Short. Usually one sentence, often under ten words.
- Confidence without vocabulary — people name the outcome and skip the method.
- Frustration is expressed as a symptom, not a cause: "it's broken", "it doesn't work".

## Phrase families worth indexing

**Visual quality (the big one)**
"make it pop" · "make it look professional" · "make it look better" · "make it more modern"
· "it looks generic" · "it looks AI-made" · "it feels flat" · "make it fancier" · "make it
cleaner" · "make it less busy" · "it needs more personality"

**Brand and taste**
"make it match my brand" · "I want it to feel like [site]" · "here's my logo" · "use my
colors" · "pick a nice font" · "make the typography better"

**Layout and mobile**
"it looks bad on my phone" · "it's too cramped" · "it's too wide on desktop" · "make it
mobile friendly" · "things overlap" · "the spacing is weird"

**Pages and structure**
"build me a landing page for…" · "add a hero" · "add a pricing section" · "add a testimonial
section" · "I need an about page" · "make a coming soon page"

**Forms and contact**
"my contact form doesn't work" · "the form doesn't send" · "add a contact form" · "collect
emails" · "sign up for a newsletter"

**Sign-in and accounts**
"add a login" · "let people sign up with Google" · "users need accounts" · "let them reset
their password" · "keep people logged in"

**Payments and commerce**
"add Stripe" · "let people pay" · "add a checkout" · "sell a product" · "subscriptions"

**Data and wiring**
"connect it to my database" · "save the submissions somewhere" · "hook it up to Airtable" ·
"pull in my Notion posts" · "use my CMS" · "show data from an API"

**Content and SEO**
"help me rank on Google" · "add meta tags" · "the page title is wrong" · "add a sitemap" ·
"share previews look bad"

**Speed and errors**
"it's slow" · "it takes forever to load" · "there's an error" · "the button does nothing" ·
"it worked yesterday" · "it only breaks sometimes"

**Deploy and launch**
"put it online" · "connect my domain" · "how do I publish this" · "it works locally but not
live" · "set up staging"

**Accessibility, in user language**
"keyboard users can't get to it" · "the text is too small" · "I can't read it" · "screen
reader says nothing" · "the contrast is bad"

## Translation pattern worth adopting

Tools like Impeccable give vague instincts short names (polish, bolder, quieter, distill).
Users say "make it pop"; the tool maps it to a named, bounded operation. Adopt the same
shape: match on the user's phrase, act on a named direction.

## Sources

- justcopy.ai — best prompts for vibe coding
- vybe.build — prompt templates
- tomsguide.com — favourite vibe coding prompts
- 0xminds.com — no-code AI website builder guide ("make it look professional" means nothing)
- playcode.io — vague vs specific prompt examples
- forbes.com — "build your startup website with Claude" prompt walkthrough
- vibecodes.net — a vibe coding stack for designers who code (named-command pattern)
- r/vibecoding, r/webdesign, r/Design — "make it pop" threads
