#!/usr/bin/env node
// Triage: how far gone is this page, before anyone decides what to do about it.
//
//   node scripts/triage.mjs <url|file> [--json]
//
// It runs `measure.mjs --json` and `perf.mjs --json` as child processes and scores the page
// from their output — it reuses their detection rather than re-implementing it. The score and
// the weights live here and in `standards/triage.md`; the thresholds they read live in
// `rulesets/thresholds.json`.
//
// Verdicts, from the owner's brief: most sites should come out ≥90% restyled; a basic
// vibecoded site should be a 100% makeover; some sites need only a small fix.
//   rebuild  ≥60 points  → target ≥90% visible change; 100% when placeholder-driven
//   restyle  25–59       → target ≥60%
//   repair   <25         → target <10%, fix only what the score names
//
// The score is a starting judgement, not a verdict — see the standard for the override rule.
// Exits 0 on a successful diagnosis, 2 on usage or IO errors. A page with broken thresholds
// still exits 0: triage expects broken pages.

import { spawn } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const BANDS = {
  rebuild: '≥90% visible change; 100% when placeholder-driven',
  restyle: '≥60%',
  repair: '<10%, fix only what is named',
};

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
const jsonOut = args.includes('--json');

if (!target || args.some((a) => a !== '--json' && a.startsWith('--'))) {
  console.error('usage: node scripts/triage.mjs <url|file> [--json]');
  process.exit(2);
}
if (!/^https?:\/\//.test(target) && !existsSync(target)) {
  console.error(`no such file: ${target}`);
  process.exit(2);
}

// Run a sibling instrument and hand back its JSON. A non-zero exit is expected — both CLIs
// exit 1 when their budgets are broken, which is exactly the situation triage scores. Only a
// crash or unparseable output is an error here.
const run = (script, name) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, target, '--json'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (c) => (out += c));
    child.stderr.on('data', (c) => (err += c));
    child.on('error', reject);
    child.on('close', (code) => {
      try {
        resolve(JSON.parse(out));
      } catch {
        reject(new Error(`${name} produced no JSON (exit ${code}). ${err.trim().split('\n')[0] || ''}`.trim()));
      }
    });
  });

let measure;
let perf;
let design;
try {
  [measure, perf, design] = await Promise.all([
    run(join(HERE, 'measure.mjs'), 'measure'),
    run(join(HERE, 'perf.mjs'), 'perf'),
    run(join(HERE, 'design-score.mjs'), 'design-score'),
  ]);
} catch (e) {
  console.error(`triage: ${e.message}`);
  process.exit(2);
}

// ---------- signals ----------
// The plan's table, with the weights made concrete. Each reason carries the count that earned
// it. Presence-based signals (contrast, tells) are scored once — their count already scores
// inside "broken findings", and the plan lists them separately for the reason it gives, not to
// multiply the same failure twice per instance.

// `measure --seo` adds SEO findings to the findings array; the SEO row of the table is scored
// from the seo block itself at low weight, so SEO findings are excluded from the high-weight
// count rather than double-scored.
const SEO_LABEL = /seo title|seo description|canonical|share card|twitter card/;
const broken = measure.findings.filter((f) => !f.ok && !SEO_LABEL.test(f.label));

const widths = measure.results;
const max = (fn) => Math.max(...widths.map(fn));
const worstSeo = widths.reduce((a, b) => (b.seo.description?.length ? b : a), widths[0]) || widths[widths.length - 1];

const missingSeo = [];
if (!worstSeo.seo.description) missingSeo.push('meta description');
if (!worstSeo.seo.canonical) missingSeo.push('canonical');
if (!worstSeo.seo.ogTitle) missingSeo.push('og:title');
if (!worstSeo.seo.ogImage) missingSeo.push('og:image');
if (!worstSeo.seo.twitterCard) missingSeo.push('twitter:card');

const badSteps = max((r) => r.type.steps.filter((s) => s < 1.15 || s > 3).length);
const tells = max((r) => r.content.tells.length);
const tellLabels = [...new Set(widths.flatMap((r) => r.content.tells))];
const taps = max((r) => (r.width <= 480 ? r.tapTargets.under44 : 0));
const rm = max((r) => (r.reducedMotion ? r.reducedMotion.movingElements : 0));
const overflowPx = max((r) => r.overflow);
const widthsMissingH1 = widths.filter((r) => r.headings.h1 !== 1).length;
const pageWeightKb = Math.round((perf.bytes.total || 0) / 1024);

const signals = {
  brokenFindings: broken.length,
  brokenFindingsByWidth: Object.fromEntries(widths.map((r) => [r.width, broken.filter((f) => f.label.startsWith(`${r.width}px`)).length])),
  placeholderTells: tells,
  tellLabels,
  contrastFailures: max((r) => r.contrast.failureCount),
  widthsMissingH1,
  skippedHeadingLevels: max((r) => r.headings.skips),
  typeSizes: max((r) => r.type.count),
  outOfRangeTypeSteps: badSteps,
  tapTargetsUnder44: taps,
  reducedMotionViolations: rm,
  missingSeoFields: missingSeo,
  overflowPx,
  pageWeightKb,
};

// ---------- score ----------
const reasons = [];
const add = (signal, weight, count, points, detail) => {
  if (points > 0) reasons.push({ signal, weight, count, points, detail });
};

add(
  'broken measure findings',
  'high',
  broken.length,
  Math.min(broken.length * 2, 32),
  broken.length ? `${broken.map((f) => f.label).join('; ')}` : null,
);
add('placeholder tells', 'high', tells, tells > 0 ? 12 : 0, tellLabels.join('; ') || null);
add('contrast failures', 'high', max((r) => r.contrast.failureCount), signals.contrastFailures > 0 ? 8 : 0, null);
add(
  'no h1 / skipped levels',
  'medium',
  widthsMissingH1 + signals.skippedHeadingLevels,
  (widthsMissingH1 > 0 ? 5 : 0) + (signals.skippedHeadingLevels > 0 ? 3 : 0),
  widthsMissingH1 ? `h1 missing at ${widthsMissingH1} of ${widths.length} width(s)` : null,
);
add(
  'type scale',
  'medium',
  (signals.typeSizes > 5 ? 1 : 0) + badSteps,
  (signals.typeSizes > 5 ? 4 : 0) + (badSteps > 0 ? 4 : 0),
  `${signals.typeSizes} distinct size(s)${badSteps ? `, ${badSteps} step(s) outside 1.15–3` : ''}`,
);
add('tap targets under 44px', 'medium', taps, taps > 0 ? 6 : 0, null);
add('reduced-motion violations', 'medium', rm, rm > 0 ? 4 : 0, null);
add('missing meta/canonical/OG', 'low', missingSeo.length, Math.min(missingSeo.length, 6), missingSeo.join(', ') || null);
add('page weight over 1.5 MB', 'low', pageWeightKb, pageWeightKb > 1536 ? 5 : 0, `${pageWeightKb} KB transferred`);

const score = reasons.reduce((a, r) => a + r.points, 0);
const designTotal = typeof design?.total === 'number' ? design.total : null;

// Two instruments, two questions (ruling 2026-12-09): triage measures damage, design-score
// measures plainness. A page that breaks no threshold but scores low on design still needs the
// visible change — the owner's "typical vibecoded site" case.
let verdict;
if (score >= 60) verdict = 'rebuild';
else if (designTotal !== null && designTotal < 60) verdict = 'restyle';
else if (score >= 25) verdict = 'restyle';
else verdict = 'repair';
// A page that breaks nothing but scores under 35 on design is a 100% makeover case.
if (verdict === 'restyle' && designTotal !== null && designTotal < 35 && score >= 25) verdict = 'rebuild';

// ---------- report ----------
if (jsonOut) {
  console.log(JSON.stringify({ verdict, score, design: designTotal, target: BANDS[verdict], reasons, signals }, null, 2));
  process.exit(0);
}

console.log(`TRIAGE  ${target}\n`);
console.log(`score    ${score} points → ${verdict}`);
if (designTotal !== null) console.log(`design   ${designTotal}/100 — ${design?.band ?? ''}`);
console.log(`target   ${BANDS[verdict]}`);
if (reasons.length === 0) {
  console.log('reasons  none — every measurable threshold passes; the fix is whatever the person named');
} else {
  console.log('reasons');
  for (const r of reasons) {
    console.log(`  ${r.weight.padEnd(6)} ${r.signal.padEnd(28)} count ${String(r.count).padEnd(4)} +${r.points}${r.detail ? `  — ${r.detail}` : ''}`);
  }
}
console.log('\nThe score is a starting judgement, not a verdict. To move a band, state why and name evidence a person can check — standards/triage.md.');
process.exit(0);
