#!/usr/bin/env node
// Gate for the six section blueprints (assets/section/<id>/).
//
// Design note: the six assets share ONE stylesheet, assets/section/sections.css
// (declared in each asset.json as ../sections.css). Duplicating it into every
// asset directory would put ~9.7 KB into each asset's payload cost — measured
// against the pack's context budget, one shared sheet is the whole point of
// the shared sheet.
//
// For every blueprint it checks, and prints per-blueprint pass/fail:
//   1. static contract — the blueprint is one landmark with an
//      aria-labelledby target, every {{slot}} is declared in section.json,
//      ids are slotted, no inline styles, no scripts, no naked divs;
//   2. the demo — links the shared ../sections.css, exactly one h1, no
//      unfilled {{slots}}, LICENSE-NOTICE.md present;
//   3. the measurement — node scripts/measure.mjs must exit 0 at 390 px and
//      1440 px (contrast, overflow, one h1, tap targets, line length, form
//      labels — the whole measurable bar). measure.mjs serves a file from
//      its own directory and refuses paths above it, so each demo is
//      measured from a throwaway fixture under /tmp: the demo copied next
//      to a symlink to the canonical stylesheet (single source of truth
//      survives; nothing is shipped or changed);
//   4. npx html-validate on the real demo;
//   5. the declared cost matches the recomputed payload bytes.
//
// Exits non-zero when any blueprint fails.

import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SECTION_DIR = join(ROOT, 'assets', 'section');
const IDS = ['hero', 'features', 'pricing', 'proof', 'cta', 'footer'];
const WIDTHS = [390, 1440];
const FIXTURES = join(tmpdir(), 'opencode', 'sg-fixtures');

let failed = 0;
const failuresFor = {};

function fail(id, label, detail) {
  (failuresFor[id] ||= []).push(`${label}: ${detail}`);
  failed++;
}

function read(file) {
  return readFileSync(file, 'utf8');
}

// ---------------------------------------------------------------- static --

const tokensIn = (html) =>
  [...html.matchAll(/\{\{([a-z0-9-]+)\}\}/g)].map((m) => m[1]);

function staticChecks(id, dir) {
  let blueprint;
  let demo;
  let schema;
  try {
    blueprint = read(join(dir, 'blueprint.html'));
    demo = read(join(dir, 'demo.html'));
    schema = JSON.parse(read(join(dir, 'section.json')));
  } catch (err) {
    fail(id, 'files', err.message);
    return;
  }

  // One landmark owning the section, named by aria-labelledby. The pricing
  // blueprint additionally nests its labelled, focusable scroll region as a
  // native <section class="sg-tablewrap">; nothing else may add a landmark.
  const labelled = blueprint.match(/aria-labelledby="([^"]+)"/);
  if (!labelled) {
    fail(id, 'labelling', 'no aria-labelledby on the landmark');
  } else {
    const target = labelled[1];
    const idSlots = blueprint.match(/id="([^"]+)"/g) || [];
    if (target.startsWith('{{')) {
      const slotName = target.slice(2, -2);
      if (!schema.slots.some((s) => s.name === slotName)) {
        fail(id, 'labelling', `aria-labelledby slot "${slotName}" is not declared in section.json`);
      }
    } else if (!idSlots.includes(`id="${target}"`)) {
      fail(id, 'labelling', `aria-labelledby="${target}" has no matching id in the blueprint`);
    }
  }
  const extraLandmarks = (blueprint.match(/<(section|footer|article|aside)\b[^>]*>/g) || [])
    .filter((tag) => !/class="[^"]*\bsg-tablewrap\b/.test(tag) && !/aria-labelledby=/.test(tag));
  if (extraLandmarks.length > 0) {
    fail(id, 'landmark', `unexpected extra landmark element(s): ${extraLandmarks.join(', ')}`);
  }

  // Every token in the blueprint is a declared slot; slots carry examples.
  const declared = new Set(schema.slots.map((s) => s.name));
  for (const token of tokensIn(blueprint)) {
    if (!declared.has(token)) {
      fail(id, 'slots', `blueprint token {{${token}}} is not declared in section.json`);
    }
  }
  for (const slot of schema.slots) {
    if (!slot.example) fail(id, 'slots', `slot "${slot.name}" has no example`);
  }
  if (!schema.when || !schema.when_not) {
    fail(id, 'schema', 'section.json needs both "when" and "when_not"');
  }
  if (schema.id !== `section/${id}`) {
    fail(id, 'schema', `id "${schema.id}" does not match section/${id}`);
  }

  // No inline styles, no scripts, no naked divs (layout divs carry an sg- class).
  if (/(\s)style=/.test(blueprint) || /(\s)style=/.test(demo)) {
    fail(id, 'inline styles', 'style attribute found');
  }
  if (/<script/i.test(blueprint) || /<script/i.test(demo)) {
    fail(id, 'scripts', 'a <script> ships with a section blueprint');
  }
  for (const [name, html] of [['blueprint', blueprint], ['demo', demo]]) {
    for (const m of html.matchAll(/<div\b[^>]*>/g)) {
      if (!/class="[^"]*\bsg-/.test(m[0])) {
        fail(id, 'divs', `${name} has a div with no sg- class (semantic or named layout wrapper required): ${m[0].slice(0, 60)}`);
      }
    }
  }

  // The demo renders the shared stylesheet, not a per-directory copy.
  if (!demo.includes('href="../sections.css"')) {
    fail(id, 'demo', 'demo.html does not link the shared ../sections.css');
  }
  if (demo.includes('href="sections.css"')) {
    fail(id, 'demo', 'demo.html links a per-directory stylesheet copy; the shared ../sections.css is canonical');
  }
  const leftover = tokensIn(demo);
  if (leftover.length > 0) {
    fail(id, 'demo', `unfilled slot(s): ${leftover.map((t) => `{{${t}}}`).join(', ')}`);
  }
  const h1s = (demo.match(/<h1\b/g) || []).length;
  if (h1s !== 1) {
    fail(id, 'demo', `${h1s} h1 element(s), expected exactly 1`);
  }
  if (!statSync(join(dir, 'LICENSE-NOTICE.md'), { throwIfNoEntry: false })?.isFile()) {
    fail(id, 'licence', 'LICENSE-NOTICE.md missing');
  }
}

// ------------------------------------------------------------- measures --

// A throwaway fixture: the demo beside a symlink to the canonical shared
// stylesheet, link rewritten for the flat fixture directory. measure.mjs
// then reads it in file mode — its own in-process server, which is the one
// configuration that navigates reliably everywhere this repo runs.
function buildFixture(id, dir) {
  const fixture = join(FIXTURES, id);
  rmSync(fixture, { recursive: true, force: true });
  mkdirSync(fixture, { recursive: true });
  cpSync(join(dir, 'demo.html'), join(fixture, 'demo.html'));
  symlinkSync(join(SECTION_DIR, 'sections.css'), join(fixture, 'sections.css'));
  const demoPath = join(fixture, 'demo.html');
  const demo = read(demoPath).replaceAll('href="../sections.css"', 'href="sections.css"');
  writeFileSync(demoPath, demo);
  return demoPath;
}

function runMeasure(id, demoPath, width) {
  const res = spawnSync(process.execPath, [join(HERE, 'measure.mjs'), demoPath, '--width', String(width)], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (res.status !== 0) {
    const tail = (res.stdout || '').split('\n').filter((l) => l.startsWith('FAIL')).join(' | ');
    fail(id, `measure ${width}px`, tail || (res.stderr || 'measure.mjs exited non-zero').trim());
  }
}

function runHtmlValidate(id, demoPath) {
  const res = spawnSync('npx', ['html-validate', demoPath], { cwd: ROOT, encoding: 'utf8' });
  if (res.status !== 0) {
    fail(id, 'html-validate', (res.stdout || res.stderr || '').trim().split('\n').slice(0, 6).join(' | '));
  }
}

function checkCost(id, dir) {
  let doc;
  try {
    doc = JSON.parse(read(join(dir, 'asset.json')));
  } catch (err) {
    fail(id, 'asset.json', err.message);
    return;
  }
  if (doc.id !== `section/${id}` || doc.type !== 'section') {
    fail(id, 'asset.json', `id/type mismatch (${doc.id}, ${doc.type})`);
  }
  for (const f of doc.files || []) {
    if (!statSync(join(dir, f), { throwIfNoEntry: false })?.isFile()) {
      fail(id, 'asset.json', `declared file ${f} is missing`);
    }
  }
  let bytes = 0;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (f === 'asset.json' || !statSync(p).isFile()) continue;
    bytes += statSync(p).size;
  }
  if (doc.cost !== bytes) {
    fail(id, 'cost', `declared ${doc.cost} B, payload is ${bytes} B`);
  }
}

// ----------------------------------------------------------------- main --

for (const id of IDS) {
  const dir = join(SECTION_DIR, id);
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
    fail(id, 'directory', `assets/section/${id}/ does not exist`);
    continue;
  }
  staticChecks(id, dir);
  checkCost(id, dir);
  const fixtureDemo = buildFixture(id, dir);
  for (const width of WIDTHS) runMeasure(id, fixtureDemo, width);
  runHtmlValidate(id, join('assets', 'section', id, 'demo.html'));
}

console.log('SECTION BLUEPRINTS — gate report\n');
for (const id of IDS) {
  const failures = failuresFor[id] || [];
  let cost = '?';
  try {
    cost = JSON.parse(read(join(SECTION_DIR, id, 'asset.json'))).cost;
  } catch {
    /* reported by checkCost */
  }
  if (failures.length === 0) {
    console.log(`  PASS  ${id.padEnd(9)} (${cost} B payload)`);
  } else {
    console.log(`  FAIL  ${id.padEnd(9)} (${cost} B payload)`);
    for (const f of failures) console.log(`          ${f}`);
  }
}

if (failed > 0) {
  console.log(`\n${failed} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll six blueprints pass the measurable bar.');
