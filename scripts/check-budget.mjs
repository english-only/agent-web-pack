#!/usr/bin/env node
// SPEC §3 — the context budget, enforced per route.
//
// A route is the unit of loading: the map is always read, one domain card is read, and the route's
// own files are read. Everything else is on demand. This measures exactly that and compares it
// against a model class, so "15–20% of the window" stops being a slogan.
//
//   node scripts/check-budget.mjs [--class=A|B] [--json]
//
// Class A — a 32k window (a small local model). Cap 35%.
// Class B — a 128k window (a 30B+ model). Cap 20%.
// Default class: A, because a pack that fits the smaller window fits the larger one.
//
// Why 35% and not the SPEC's 15–20%: measured, not aspired. A route loads the map, one domain card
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
const CLASSES = {
  A: { window: 32768, cap: 0.35, label: '32k window (small local model)' },
  B: { window: 131072, cap: 0.2, label: '128k window (30B+)' },
};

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
  const loads = (route.load || []).map((l) => ({ path: l.path, bytes: size(l.path) }));
  const loaded = mapBytes + cardBytes + loads.reduce((n, l) => n + l.bytes, 0);
  const tokens = loaded / CHARS_PER_TOKEN;
  const pct = (100 * tokens) / cls.window;
  rows.push({
    id: route.id,
    domain: route.domain,
    bytes: loaded,
    tokens: Math.round(tokens),
    pct: Number(pct.toFixed(1)),
    over: pct > 100 * cls.cap,
    loads,
  });
}

const over = rows.filter((r) => r.over);

if (json) {
  console.log(JSON.stringify({ class: className, cap: cls.cap, window: cls.window, rows, over: over.map((r) => r.id) }, null, 2));
} else {
  console.log(`  class ${className}: ${cls.label}, cap ${cls.cap * 100}%`);
  console.log(`  map ${mapBytes} B · ${CHARS_PER_TOKEN} chars/token (approximation)\n`);
  for (const r of [...rows].sort((a, b) => b.pct - a.pct)) {
    const flag = r.over ? '✖' : '·';
    console.log(`${flag} ${r.id.padEnd(18)} ${String(r.bytes).padStart(6)} B  ≈${String(r.tokens).padStart(5)} tok  ${String(r.pct).padStart(5)}%`);
    if (r.over) {
      for (const l of r.loads) if (l.bytes > 0) console.log(`      ${String(l.bytes).padStart(6)} B  ${l.path}`);
    }
  }
}

if (over.length) {
  console.error(`\n✖ ${over.length} route(s) exceed the ${cls.cap * 100}% cap: ${over.map((r) => r.id).join(', ')}`);
  console.error('  Either the route loads too much, or a file it names is bigger than it needs to be.');
  process.exit(1);
}

console.log(`\n✓ every route fits ${cls.cap * 100}% of a ${cls.window}-token window (${rows.length} routes).`);
