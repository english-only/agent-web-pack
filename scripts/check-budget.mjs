#!/usr/bin/env node
// SPEC §3 — the context budget, enforced per route.
//
// A route is the unit of loading: the map is always read, one domain card is read, and the route's
// own files are read. Everything else is on demand. This measures exactly that and compares it
// against a model class, so "15–20% of the window" stops being a slogan.
//
//   node scripts/check-budget.mjs [--class=A|B] [--json]
//
// Class A — a 32k window (a small local model). Target 30%, ceiling 45%.
// Class B — a 128k window (a 30B+ model). Target 15%, ceiling 20%.
// Default class: A, because a pack that fits the smaller window fits the larger one.
//
// Two numbers, because one number either ratchets or lies. The TARGET is the goal; the CEILING is
// where the gate stops growth. A route above target is printed as a candidate for splitting.
//
// Why the ceiling is 45% and not the SPEC's 15–20%: measured, not aspired. A route loads the map, one domain card
// and its named files, and the vendored skills are 10–15 KB each — a redesign genuinely costs
// ~32% of a 32k window once the engine and the guardrail are both loaded. The SPEC's 15–20% is
// reachable only with progressive disclosure (load a skill summary, fetch the body on demand),
// which is recorded as an open question rather than pretended. The cap is here to stop the load
// growing further, which is what a gate can honestly do.
//
// Bytes→tokens uses one stated assumption: 3.6 characters per token for English prose plus code.
// It is an approximation and is printed as one, so nobody mistakes it for a measurement of a
// specific tokeniser.

import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const CHARS_PER_TOKEN = 3.6;
const recorded = JSON.parse(readFileSync(new URL('../rulesets/thresholds.json', import.meta.url), 'utf8')).budget;
const CLASSES = Object.fromEntries(
  Object.entries(recorded.classes).map(([k, v]) => [k, {
    window: v.windowTokens,
    target: v.targetPercent / 100,
    ceiling: v.ceilingPercent / 100,
    label: v.label,
  }]),
);

const args = process.argv.slice(2);
const json = args.includes('--json');
const classArg = args.find((a) => a.startsWith('--class='));
const className = classArg ? classArg.split('=')[1].toUpperCase() : 'A';
const cls = CLASSES[className];
if (!cls) {
  console.error(`unknown class: ${className} (A or B)`);
  process.exit(2);
}

const index = JSON.parse(readFileSync('index.json', 'utf8'));
const size = (p) => (existsSync(p) && statSync(p).isFile() ? statSync(p).size : 0);

// The always-read layer: the map, plus the domain card the route names.
const MAP = 'AGENTS.md';
const mapBytes = size(MAP);

const rows = [];
for (const route of index.routes) {
  const cardPath = join('DOMAINS', `${route.domain}.md`);
  const cardBytes = size(cardPath);
  // A script is executed, not read into context: its source never reaches the model. Counting it
  // would punish a route for shipping a checker, which is the opposite of the behaviour we want.
  const loads = (route.load || [])
    .filter((l) => !/\.(mjs|js|cjs|ts|sh)$/.test(l.path))
    .map((l) => ({ path: l.path, bytes: size(l.path) }));
  const loaded = mapBytes + cardBytes + loads.reduce((n, l) => n + l.bytes, 0);
  const tokens = loaded / CHARS_PER_TOKEN;
  const pct = (100 * tokens) / cls.window;
  rows.push({
    id: route.id,
    domain: route.domain,
    bytes: loaded,
    tokens: Math.round(tokens),
    pct: Number(pct.toFixed(1)),
    over: pct > 100 * cls.ceiling,
    aboveTarget: pct > 100 * cls.target,
    loads,
  });
}

const over = rows.filter((r) => r.over);

if (json) {
  console.log(JSON.stringify({ class: className, target: cls.target, ceiling: cls.ceiling, window: cls.window, rows, over: over.map((r) => r.id) }, null, 2));
} else {
  console.log(`  class ${className}: ${cls.label} — target ${cls.target * 100}%, ceiling ${cls.ceiling * 100}%`);
  console.log(`  map ${mapBytes} B · ${CHARS_PER_TOKEN} chars/token (approximation)\n`);
  for (const r of [...rows].sort((a, b) => b.pct - a.pct)) {
    const flag = r.over ? '✖' : r.aboveTarget ? '!' : '·';
    console.log(`${flag} ${r.id.padEnd(18)} ${String(r.bytes).padStart(6)} B  ≈${String(r.tokens).padStart(5)} tok  ${String(r.pct).padStart(5)}%`);
    if (r.over) {
      for (const l of r.loads) if (l.bytes > 0) console.log(`      ${String(l.bytes).padStart(6)} B  ${l.path}`);
    }
  }
}

if (over.length) {
  console.error(`\n✖ ${over.length} route(s) exceed the ${cls.ceiling * 100}% ceiling: ${over.map((r) => r.id).join(', ')}`);
  console.error('  Either the route loads too much, or a file it names is bigger than it needs to be.');
  process.exit(1);
}

const above = rows.filter((r) => r.aboveTarget);
console.log(`\n✓ every route fits the ${cls.ceiling * 100}% ceiling of a ${cls.window}-token window (${rows.length} routes).`);
if (above.length) console.log(`  above the ${cls.target * 100}% target: ${above.map((r) => r.id).join(', ')} — allowed, but these are the routes to split first.`);
