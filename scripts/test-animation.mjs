#!/usr/bin/env node
// Test gate for assets/animation/library-recipes — the library recipes asset.
//
//   node scripts/test-animation.mjs [asset-directory]
//
// Asserts, one line each, exiting non-zero on any failure:
//   1. each recipe file parses as an ES module (node --check against a .mjs copy,
//      so the ESM import statements are parsed as modules, not scripts);
//   2. each recipe contains the library's real import, its verified API calls,
//      and a prefers-reduced-motion branch;
//   3. demo.html passes html-validate;
//   4. demo.html passes the measure instrument (exit 0).

import { readFileSync, writeFileSync, statSync, rmSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const REL = process.argv[2] ?? 'assets/animation/library-recipes';
const ASSET = join(ROOT, REL);

let failed = false;
const ok = (message) => console.log(`✓ ${message}`);
const fail = (message) => {
  failed = true;
  console.error(`✖ ${message}`);
};

const RECIPES = ['recipes/anime-scope-counter.js', 'recipes/motion-press-feedback.js'];

// --- 1. ESM syntax check ----------------------------------------------------
// node --check rejects ESM import/export in a .js file (parsed as a script), so
// each recipe is checked through a .mjs copy in a temp dir. No execution: bare
// specifiers ('animejs', 'motion') would fail at import time, not parse time.

const tmp = mkdtempSync(join(tmpdir(), 'test-animation-'));
try {
  for (const rel of RECIPES) {
    const path = join(ASSET, rel);
    try {
      statSync(path);
    } catch {
      fail(`${rel} is missing`);
      continue;
    }
    const mjsCopy = join(tmp, rel.replace(/[\\/]/g, '-'));
    writeFileSync(mjsCopy, readFileSync(path));
    const run = spawnSync(process.execPath, ['--check', mjsCopy], { encoding: 'utf8' });
    if (run.status === 0) ok(`${rel} parses as an ES module (node --check)`);
    else fail(`${rel} does not parse: ${(run.stderr || '').trim().split('\n')[0]}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// --- 2. required API and reduced-motion markers ------------------------------
// Exact fragments from the Context7-verified v5/v15 APIs (2026-12-17) — these
// fail if a recipe drifts to an invented API or loses its reduced-motion branch.

const REQUIRED = [
  ['recipes/anime-scope-counter.js', "from 'animejs'", 'imports from the animejs package'],
  ['recipes/anime-scope-counter.js', 'createScope', 'uses createScope (v5 scope API)'],
  ['recipes/anime-scope-counter.js', 'mediaQueries', 'declares scope mediaQueries'],
  ['recipes/anime-scope-counter.js', 'prefers-reduced-motion', 'branches on prefers-reduced-motion'],
  ['recipes/anime-scope-counter.js', 'IntersectionObserver', 'triggers on scroll via IntersectionObserver'],
  ['recipes/anime-scope-counter.js', 'stagger', 'staggers the multi-target entrance'],
  ['recipes/motion-press-feedback.js', "from 'motion'", 'imports from the motion package'],
  ['recipes/motion-press-feedback.js', 'press(', 'implements press feedback'],
  ['recipes/motion-press-feedback.js', 'hover(', 'implements hover feedback'],
  ['recipes/motion-press-feedback.js', 'inView(', 'implements the scroll-in'],
  ['recipes/motion-press-feedback.js', 'prefers-reduced-motion', 'branches on prefers-reduced-motion'],
];
for (const [rel, needle, what] of REQUIRED) {
  const path = join(ASSET, rel);
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    continue; // already failed above
  }
  if (text.includes(needle)) ok(`${rel}: ${what}`);
  else fail(`${rel}: ${what} — "${needle}" not found`);
}

// --- 3. html-validate on the demo -------------------------------------------

const demo = join(ASSET, 'demo.html');
try {
  statSync(demo);
  const hv = spawnSync('npx', ['html-validate', 'demo.html'], { cwd: ASSET, encoding: 'utf8' });
  if (hv.status === 0) ok('demo.html passes html-validate');
  else fail(`demo.html fails html-validate: ${(hv.stdout || hv.stderr || '').trim().split('\n').slice(0, 4).join(' | ')}`);
} catch {
  fail('demo.html is missing');
}

// --- 4. the measure instrument on the demo -----------------------------------

const m = spawnSync(process.execPath, ['scripts/measure.mjs', join(REL, 'demo.html')], {
  cwd: ROOT,
  encoding: 'utf8',
  timeout: 120_000,
});
if (m.status === 0) ok('demo.html passes measure (exit 0)');
else fail(`measure fails (exit ${m.status}): ${(m.stdout || m.stderr || '').trim().split('\n').slice(-6).join(' | ')}`);

if (failed) {
  console.error(`\ntest-animation: FAIL`);
  process.exit(1);
}
console.log(`\ntest-animation: all checks pass for ${REL}`);
