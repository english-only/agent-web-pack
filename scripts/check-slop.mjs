#!/usr/bin/env node
// Slop check — the structural tells of an AI-generated page, from the public
// design-criticism corpus compiled 2026 (the "30 reasons your site looks
// vibecoded" list and overlapping lists from four more reels; sources in
// standards/slop.md).
//
//   node scripts/check-slop.mjs <file.html|dir ...> [--json]
//
// A tell is only a finding when it is PRESENT as described. The checker is
// advisory-in-kind (these are craft signals, not WCAG failures) but binary in
// verdict: a shipped page with 3+ tells is template-grade, and the report says
// which tells and where.
//
// Not every tell is DOM-checkable. These are the ones a static scan can see,
// grouped by the spec sections they belong to:
//   colour/gradient: harsh-gradients, rainbow-hues, neon-on-dark,
//     purple-black, pastel-only, pure-white
//   structure: three-cards, bento-grid, terminal-hero, pricing-tiers,
//     checkmark-bullets, left-stripe
//   typography/copy: em-dashes, sparkle-icons, emoji-headings, it-not-x
//   chrome: liquid-glass, dot-grid, radial-orbs, soft-radius, shadow-everything
//   trust: no-tos, no-privacy
// Craft-only tells (not checkable here): "no real product demos", hover-
// animations-everywhere (needs a live cursor), font choice as a tell (the pack
// ships font pairings instead), no skeleton loaders (state kit covers it).
//
// Exit 0 when the tell count is below the threshold, 1 when a page carries
// three or more (template-grade), 2 on usage or IO errors. --json reports
// per-page counts and findings either way.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const USAGE = 'usage: node scripts/check-slop.mjs <file.html|dir ...> [--json]';
const THRESHOLD = 3;

const TELLS = [
  { id: 'em-dashes', section: 'copy', test: /—/, desc: 'em dashes in body copy' },
  { id: 'checkmark-bullets', section: 'structure', test: /<li[^>]*>\s*(?:✓|✔|✅)/, desc: 'checkmark bullets' },
  { id: 'sparkle-icons', section: 'copy', test: /(?:✨|class="[^"]*sparkle)/, desc: 'sparkle icons' },
  { id: 'emoji-heading', section: 'copy', test: /<h[12][^>]*>[^<]*(?:🚀|💡|🎯|🔥|⚡)/, desc: 'emoji in headings' },
  { id: 'terminal-hero', section: 'structure', test: /class="[^"]*terminal[^"]*"/i, desc: 'terminal-window hero' },
  { id: 'three-cards', section: 'structure', test: /(?:grid-template-columns[^;"]*repeat\(3|class="[^"]*grid-cols-3)/, desc: 'three cards in a row' },
  { id: 'pricing-tiers', section: 'structure', test: /class="[^"]*(?:pricing|tiers?)[^"]*"/i, desc: 'tiered pricing block' },
  { id: 'bento-grid', section: 'structure', test: /class="[^"]*bento[^"]*"/i, desc: 'bento grid' },
  { id: 'left-stripe', section: 'chrome', test: /border-left[^;]*\d+px\s+solid\s+(?!transparent)/i, desc: 'coloured left stripe' },
  { id: 'liquid-glass', section: 'chrome', test: /backdrop-filter[^;]*(?:blur|saturate)/i, desc: 'liquid glass' },
  { id: 'dot-grid', section: 'chrome', test: /(?:radial-gradient\([^)]*1px|background-image[^;]*dot)/i, desc: 'dot-grid background' },
  { id: 'radial-orbs', section: 'chrome', test: /(?:radial-gradient\([^)]*(?:blur|orb)|class="[^"]*orb)/i, desc: 'radial orbs' },
  { id: 'harsh-gradient', section: 'colour', test: /linear-gradient\([^)]*(?:#[0-9a-f]{6}[^)]*#[0-9a-f]{6})/i, desc: 'multi-stop hex gradient' },
  { id: 'pure-white', section: 'colour', test: /background(?:-color)?\s*:\s*#fff(?:fff)?\b/i, desc: 'pure white background' },
  { id: 'soft-radius', section: 'chrome', test: /border-radius\s*:\s*(?:2[0-9]|3[0-9]|[4-9]\d)px/, desc: 'soft corner radius ≥20px' },
  { id: 'shadow-everything', section: 'chrome', test: /box-shadow[^;]*/, desc: 'box shadows (count below)' },
];

// Colour tells need the computed palette, not a string match: rainbow (many
// hues), neon-on-dark, purple-on-black, pastel-only. Derived from inline hex
// values in the page source — good enough for a static scan.
function colourTells(html) {
  const found = [];
  const hexes = [...html.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0]);
  const rgbs = [...html.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g)].map((m) => m.slice(1).map(Number));
  const hues = new Set();
  for (const [r, g, b] of rgbs) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (sat < 0.15) continue;
    let h = 0;
    if (max === r) h = ((g - b) / (max - min)) % 6;
    else if (max === g) h = (b - r) / (max - min) + 2;
    else h = (r - g) / (max - min) + 4;
    hues.add(Math.round((h * 60) / 30) * 30);
  }
  for (const hx of hexes) {
    const n = parseInt(hx.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max === 0 || (max - min) / max < 0.15) continue;
    let h = 0;
    if (max === r) h = ((g - b) / (max - min)) % 6;
    else if (max === g) h = (b - r) / (max - min) + 2;
    else h = (r - g) / (max - min) + 4;
    hues.add(Math.round((h * 60) / 30) * 30);
  }
  if (hues.size >= 5) found.push({ id: 'rainbow-hues', section: 'colour', desc: `${hues.size} distinct hue families` });
  const darkBackgrounds = [...html.matchAll(/#([0-9a-fA-F]{6})\b/g)]
    .map((m) => parseInt(m[1], 16))
    .filter((n) => (n >> 16 & 255) < 32 && (n >> 8 & 255) < 32 && (n & 255) < 48);
  const dark = darkBackgrounds.length > 0;
  if (dark && /#(?:8b5cf6|7c3aed|a855f7|9333ea|6d28d9)/i.test(html)) found.push({ id: 'purple-black', section: 'colour', desc: 'purple accents on a near-black page' });
  if (dark && /#(?:22d3ee|06b6d4|00ffff|39ff14|ff00ff|00ffcc)/i.test(html)) found.push({ id: 'neon-on-dark', section: 'colour', desc: 'neon accents on a near-black page' });
  const pastels = hexes.filter((h) => {
    const n = parseInt(h.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return Math.min(r, g, b) > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 40;
  });
  if (pastels.length >= 5 && rgbs.length === 0) found.push({ id: 'pastel-only', section: 'colour', desc: 'everything is pastel' });
  return found;
}

// Trust tells need the page to be a marketing page with links at all.
function trustTells(html) {
  const found = [];
  const links = [...html.matchAll(/<a[^>]*href="([^"]*)"/g)].map((m) => m[1]);
  const hasTerms = links.some((l) => /term|tos|legal/i.test(l));
  const hasPrivacy = links.some((l) => /privacy|gdpr|cookie/i.test(l));
  const hasNav = /<nav|<footer/i.test(html);
  if (hasNav && links.length >= 3 && !hasTerms) found.push({ id: 'no-tos', section: 'trust', desc: 'no terms link on a page with a nav' });
  if (hasNav && links.length >= 3 && !hasPrivacy) found.push({ id: 'no-privacy', section: 'trust', desc: 'no privacy link on a page with a nav' });
  return found;
}

function scan(file) {
  const html = readFileSync(file, 'utf8');
  const findings = [];
  const seen = new Set();
  for (const tell of TELLS) {
    if (tell.id === 'shadow-everything') {
      const count = (html.match(/box-shadow/g) || []).length;
      if (count >= 5) findings.push({ id: tell.id, desc: `${tell.desc} — ${count} shadows` });
      continue;
    }
    if (tell.test.test(html) && !seen.has(tell.id)) {
      seen.add(tell.id);
      findings.push({ id: tell.id, desc: tell.desc });
    }
  }
  findings.push(...colourTells(html).filter((f) => !seen.has(f.id)));
  findings.push(...trustTells(html).filter((f) => !seen.has(f.id)));
  return { file, findings, count: findings.length };
}

function collect(dir, out) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) collect(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
}

// ---------- run ----------

const args = process.argv.slice(2);
const json = args.includes('--json');
const inputs = args.filter((a) => a !== '--json');
if (!inputs.length) { console.error(USAGE); process.exit(2); }

const files = [];
for (const input of inputs) {
  const st = statSync(input);
  if (st.isDirectory()) collect(input, files);
  else if (input.endsWith('.html')) files.push(input);
  else { console.error(`✖ ${input}: not an .html file or a directory`); console.error(USAGE); process.exit(2); }
}
files.sort();

const results = files.map((f) => scan(f));
const flagged = results.filter((r) => r.count >= THRESHOLD);

if (json) {
  console.log(JSON.stringify({ ok: flagged.length === 0, threshold: THRESHOLD, pages: results, flagged: flagged.map((r) => r.file) }, null, 2) + '\n');
} else {
  for (const r of results) {
    const verdict = r.count >= THRESHOLD ? '✖' : r.count > 0 ? '·' : '✓';
    console.log(`${verdict} ${r.file} — ${r.count} tell(s)${r.count ? `: ${r.findings.map((f) => f.id).join(', ')}` : ' — clean'}`);
  }
  if (flagged.length) {
    console.error(`\n✖ ${flagged.length} of ${results.length} page(s) carry ${THRESHOLD}+ slop tells — template-grade.`);
    console.error('  Each tell is craft, not law: fix the ones that fit the design, keep the ones that are the brand.');
  } else {
    console.log(`\n✓ ${results.length} page(s) below the ${THRESHOLD}-tell threshold.`);
  }
}
process.exit(flagged.length ? 1 : 0);
