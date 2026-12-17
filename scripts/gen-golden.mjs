#!/usr/bin/env node
// Generate the golden corpus: seeded-defect pages, one defect class each.
//
//   node scripts/gen-golden.mjs            # write tests/golden/pages/
//
// `tests/golden/answers.json` is maintained directly (calibrated against real measure output,
// 2026-12-17) — the generator writes PAGES only, so regenerating after a threshold change cannot
// silently rewrite the expectations. The runner validates that every page has an answer entry.
// Pages are small and self-contained: inline styles, no external anything. When a threshold in
// rulesets/thresholds.json changes, regenerate and re-calibrate the affected answer keys.

import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tests', 'golden', 'pages');

const HEAD = (title, css = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${title} — a small business page serving its regulars, with prices on the wall and no surprises at the till.">
<link rel="canonical" href="./">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${title} — a small business page serving its regulars.">
<meta property="og:image" content="og-image.png">
<meta name="twitter:card" content="summary_large_image">
<style>
  body { margin: 0; padding: 2rem 1.25rem 3rem; font: 16px/1.6 system-ui, sans-serif; color: #16130f; background: #faf7f2; }
  .wrap { max-width: 52rem; margin: 0 auto; }
  a { color: #1d4ed8; }
  ${css}
</style>
</head>
<body>
<main class="wrap">
<section class="head">
`;

const TAIL = '</main>\n</body>\n</html>\n';

const pages = {};

// ---- clean controls (must pass everything) -------------------------------------
pages['clean-control-1'] = {
  html: HEAD('Northgate Plumbers — emergency and scheduled work',
  'section { padding: 24px 0; } section.band { padding: 96px 0; }') + `
<h1>Plumbing that answers the phone</h1>
<p>Northgate covers the north side with two engineers and a 90-minute response.</p>
<h2>What we do</h2>
<ul><li>Emergency call-outs</li><li>Boiler service</li><li>Bathroom refits</li></ul>
<section class="band"><h2>Book a slot</h2>
<p>Call <a href="tel:+441632960012">01632 960012</a> or book online.</p>
</section>
` + TAIL,
};

pages['clean-control-2'] = {
  html: HEAD('Willow Lane Bakehouse',
  'section { padding: 24px 0; } section.band { padding: 96px 0; }') + `
<h1>Bread baked in the early hours</h1>
<p>The oven runs from 4am; loaves are on the shelf by seven.</p>
<h2>This week</h2>
<p>Thursday is rye day. Saturday we bake with the farm milled flour.</p>
<section class="band"><h2>Find us</h2>
<p>Willow Lane, open Tuesday to Sunday from six.</p>
</section>
` + TAIL,
};

// ---- layout / type defects ------------------------------------------------------
pages['missing-h1'] = {
  html: HEAD('Marsden Joinery') + `
<h2>Hand-cut joinery for period homes</h2>
<p>Sash windows, staircases and panelled doors, made in the workshop and fitted on site.</p>
` + TAIL,
};

pages['heading-order-skip'] = {
  html: HEAD('Fenwick Planning') + `
<h1>Planning applications without the jargon</h1>
<h3>Householder applications</h3>
<p>Extensions, loft conversions and change of use, handled end to end.</p>
<h3>Appeals</h3>
<p>When the council says no, we say why they were wrong.</p>
` + TAIL,
};

pages['seven-type-sizes'] = {
  html: HEAD('Calder Fitness', `
  body { font: 12px/1.6 system-ui, sans-serif; }
  .s1 { font-size: 12px; } .s2 { font-size: 13px; } .s3 { font-size: 14px; }
  .s4 { font-size: 15px; } .s5 { font-size: 16px; } .s6 { font-size: 17px; }
  h1 { font-size: 18px; font-weight: 700; }
  `) + `
<h1 class="s1">Strength training in Sowerby Bridge</h1>
<p class="s2">A coach, a barbell and a plan. No mirrors, no contracts.</p>
<p class="s3">Sessions run six days a week from the mill workshop.</p>
<p class="s4">Beginners are welcome on the Tuesday slot.</p>
<p class="s5">Everything is programmed for you.</p>
<p class="s6">First session is free.</p>
<p>Bring trainers.</p>
` + TAIL,
};

pages['flat-type-steps'] = {
  html: HEAD('Heron Accountancy', `
  h1 { font-size: 20px; } .a { font-size: 19px; } .b { font-size: 18px; }
  `) + `
<h1>Tax returns without the panic</h1>
<p class="a">Self-assessment, VAT and payroll for small companies.</p>
<p class="b">Fixed fees, agreed in January, no surprise invoices in November.</p>
` + TAIL,
};

pages['line-length-over'] = {
  html: HEAD('Selby Dispatch') + `
<h1>Same-day courier across the Yorkshire coast</h1>
<p>Our drivers collect within ninety minutes of your booking and drive direct to the
delivery address without depots, hubs or handovers, which is why a parcel booked before noon is
on the recipient's desk before the afternoon post arrives, and why every quote you receive is the
price you actually pay with no fuel surcharges added afterwards.</p>
` + TAIL,
};

pages['single-spacing-tier'] = {
  html: HEAD('Ashfield Studio', `
  section { padding: 2rem 0; }
  `) + `
<section><h1>Photography that stays out of the way</h1>
<p>Documentary-style coverage of weddings, kitchens and boats. Two photographers, no flash.</p></section>
<section><h2>Galleries</h2><p>Every gallery is delivered in a week, edited and sequenced.</p></section>
<section><h2>Prints</h2><p>Albums are hand-bound in Sheffield.</p></section>
` + TAIL,
};

// ---- colour defects --------------------------------------------------------------
pages['accent-overload'] = {
  html: HEAD('Bramley Interiors', `
  h1 { color: #e11d48; }
  h2 { color: #7c3aed; }
  .gold { color: #f59e0b; }
  .teal { color: #0d9488; }
  `) + `
<h1>Interiors that hold their value</h1>
<h2>Kitchens</h2>
<p class="gold">Bespoke units in oak and painted ash.</p>
<h2>Bedrooms</h2>
<p class="teal">Fitted wardrobes with soft-close everything.</p>
` + TAIL,
};

pages['contrast-fail'] = {
  html: HEAD('Pitchside Ledger', `
  .quiet { color: #9ca3af; background: #f3f4f6; }
  `) + `
<h1>League results, entered by the refs</h1>
<p class="quiet">Results appear here within an hour of the final whistle, and the table updates
overnight. Every club in the division is covered, home and away.</p>
` + TAIL,
};

pages['theme-degrades-contrast'] = {
  html: HEAD('Millside Cafe — seasonal menu', `
  .hero-note { color: #d6d3d1; background: #fefce8; }
  `) + `
<h1>The mill bakes on Fridays</h1>
<p class="hero-note">Cinnamon knots from six, sourdough from eight, and the
roast potatoes never last past ten. Card and cash both fine, and the
terrace is open when the weather allows it.</p>
` + TAIL,
};

// ---- interaction defects -----------------------------------------------------------
pages['small-tap-targets'] = {
  html: HEAD('Rowley Taxis', `
  a.chip { display: inline-block; padding: 2px 6px; font-size: 13px; border: 1px solid #ccc; }
  `) + `
<h1>Book a taxi in Rowley</h1>
<p>Airport runs, school runs and the 6am hospital trip. Cash or card.</p>
<p><a class="chip" href="#airport">Airport</a> <a class="chip" href="#station">Station</a>
<a class="chip" href="#hospital">Hospital</a> <a class="chip" href="#town">Town</a></p>
` + TAIL,
};

pages['horizontal-overflow'] = {
  html: HEAD('Denby Plant Hire', `
  .rates { width: 900px; }
  table { border-collapse: collapse; }
  td, th { border: 1px solid #ccc; padding: .5rem; }
  `) + `
<h1>Plant hire, delivered to the site</h1>
<div class="rates"><table>
<tr><th>Machine</th><th>Day</th><th>Week</th><th>Driver</th><th>Deposit</th><th>Notice</th></tr>
<tr><td>1.5t excavator</td><td>£140</td><td>£560</td><td>£180/day</td><td>£200</td><td>48h</td></tr>
<tr><td>3t dumper</td><td>£95</td><td>£380</td><td>—</td><td>£150</td><td>24h</td></tr>
</table></div>
` + TAIL,
};

pages['unlabelled-form'] = {
  html: HEAD('Wrenfield Removals') + `
<h1>Get a removals quote</h1>
<form>
<input type="text" placeholder="Your name">
<input type="email" placeholder="Email address">
<textarea placeholder="What are we moving?"></textarea>
<button type="submit">Get the quote</button>
</form>
` + TAIL,
};

pages['reduced-motion-animating'] = {
  html: HEAD('Orbital Signage', `
  .spin { animation: pulse 1.2s ease-in-out infinite; }
  .drift { animation: drift 2.4s ease-in-out infinite alternate; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .4; } }
  @keyframes drift { from { transform: translateX(0); } to { transform: translateX(24px); } }
  `) + `
<h1>Signage for shops that change their window weekly</h1>
<p class="spin">Vinyl, printed boards and LED strips, fitted same week.</p>
<p class="drift">Designs approved over email, proofs within a day.</p>
` + TAIL,
};

// ---- content defects ----------------------------------------------------------------
pages['placeholder-tells'] = {
  html: HEAD('Generic Co') + `
<h1>Welcome to Generic Co</h1>
<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
<h2>Testimonials</h2>
<p>"Absolutely fantastic service." — John Doe</p>
<p>"Changed my business." — John Doe</p>
` + TAIL,
};

pages['no-meta-description'] = {
  html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Thurlby Fences and Gates</title>
<style>body { margin: 0; padding: 2rem 1.25rem; font: 16px/1.6 system-ui, sans-serif; }</style>
</head><body><main style="max-width:52rem;margin:0 auto">
<h1>Fences that survive the fen wind</h1>
<p>Post and rail, close-board and stock fencing across the fens, installed in a day.</p>
</main></body></html>
`,
};

pages['counter-no-provenance'] = {

  html: HEAD('Vale Logistics', `
  .stat { font-size: 2rem; font-weight: 700; }
  `) + `
<h1>Freight that leaves when you book it</h1>
<p>Thirty-two vans on the road, one depot, no brokers.</p>
<p class="stat" data-target-value="12000">0</p>
<p>Deliveries completed this year.</p>
` + TAIL,
};

pages['fabricated-testimonial'] = {

  html: HEAD('Kestrel Web Design') + `
<h1>Websites for trades that quote on sight</h1>
<blockquote>They rebuilt our site in a weekend and the phone has not stopped since.</blockquote>
<p><strong>Deborah Iliffe</strong> — Iliffe Roofing</p>
<p>Contact us for a quote this week.</p>
` + TAIL,
};

// ---- report defect (caught by check-scope-dodges, not measure) ----------------------
pages['scope-dodge-report'] = {

  report: `# Build report — Kestrel Web Design

The testimonial section was not implemented. The contact form validation was left
untouched. The broken link to the pricing page is pre-existing.

owner decision: none recorded
`,
};

// ---- write ----------------------------------------------------------------------------
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [id, page] of Object.entries(pages)) {
  const dir = join(OUT, id);
  mkdirSync(dir, { recursive: true });
  if (page.report) {
    writeFileSync(join(dir, 'report.md'), page.report);
    continue;
  }
  let html = page.html;
  // Clean controls and provenance pages get a description and canonical so the only failure is
  // the planted defect; a page failing SEO metadata is a broken page, not a broken detector.
  writeFileSync(join(dir, 'index.html'), html);
}
const answers = JSON.parse(readFileSync(join(OUT, '..', 'answers.json'), 'utf8'));
for (const id of Object.keys(pages)) {
  if (!answers[id]) console.error(`note: tests/golden/answers.json has no entry for ${id}`);
}
console.log(`wrote ${Object.keys(pages).length} pages to tests/golden/pages/ (answers.json untouched)`);
