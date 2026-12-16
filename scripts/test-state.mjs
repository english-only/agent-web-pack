#!/usr/bin/env node
// Verify the state kit (assets/state/kit):
//
//   1. kit.html carries all sixteen states — loading, empty, error, success
//      for each of the four containers (list, table, form, card);
//   2. demo.html carries the announcement hooks: aria-busy, role="alert",
//      role="status";
//   3. both pages pass html-validate;
//   4. the demo passes the pack's measurement (scripts/measure.mjs), which
//      includes the reduced-motion check.
//
// Prints one PASS/FAIL line per check. Exits non-zero on any failure.
//
//   node scripts/test-state.mjs

import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KIT = join(ROOT, 'assets', 'state', 'kit');

const CONTAINERS = ['list', 'table', 'form', 'card'];
const STATES = ['loading', 'empty', 'error', 'success'];

let failed = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
};

// ---- 1. kit.html: every container × state template present ----------------

const kitPath = join(KIT, 'kit.html');
const demoPath = join(KIT, 'demo.html');

let kit = '';
let demo = '';
try {
  kit = readFileSync(kitPath, 'utf8');
  check(true, 'kit.html readable');
} catch (err) {
  check(false, 'kit.html readable', err.message);
}
try {
  demo = readFileSync(demoPath, 'utf8');
  check(true, 'demo.html readable');
} catch (err) {
  check(false, 'demo.html readable', err.message);
}

// Split the reference page into per-container chunks (sections do not nest).
for (const container of CONTAINERS) {
  const start = kit.indexOf(`data-container="${container}"`);
  const next = kit.slice(start + 1).search(/data-container="[a-z]+"/);
  const chunk = next === -1 ? kit.slice(start) : kit.slice(start, start + 1 + next);
  for (const state of STATES) {
    check(
      chunk.includes(`<template data-state="${state}">`),
      `kit.html ${container}/${state} template`,
    );
  }
}

// ---- 2. demo.html: the a11y hooks the five rules depend on -----------------

check(demo.includes('aria-busy'), 'demo.html has aria-busy');
check(demo.includes('role="alert"'), 'demo.html has role="alert"');
check(demo.includes('role="status"'), 'demo.html has role="status"');
check(
  (demo.match(/class="st-state"/g) || []).length +
    (demo.match(/class="st-state" /g) || []).length >= 16,
  'demo.html renders 16 state panels',
);

// ---- 3. html-validate on both pages ----------------------------------------

const htmlValidate = spawnSync('npx', ['html-validate', 'assets/state/kit/kit.html', 'assets/state/kit/demo.html'], {
  cwd: ROOT,
  encoding: 'utf8',
});
check(
  htmlValidate.status === 0,
  'html-validate (kit.html + demo.html)',
  htmlValidate.status === 0 ? 'clean' : (htmlValidate.stdout || htmlValidate.stderr).trim().split('\n').slice(0, 4).join(' | '),
);

// ---- 4. the measurement, including the reduced-motion check ----------------

const measure = spawnSync(process.execPath, [join(HERE, 'measure.mjs'), 'assets/state/kit/demo.html'], {
  cwd: ROOT,
  encoding: 'utf8',
  timeout: 120000,
});
check(
  measure.status === 0,
  'scripts/measure.mjs assets/state/kit/demo.html',
  measure.status === 0 ? 'no threshold broken' : (measure.stdout || measure.stderr).trim().split('\n').filter((l) => l.startsWith('FAIL')).slice(0, 4).join(' | ') || `exit ${measure.status}`,
);

console.log(failed ? `\n${failed} state kit check(s) failed.` : '\nState kit verified.');
process.exit(failed ? 1 : 0);
