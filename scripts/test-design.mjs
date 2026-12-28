#!/usr/bin/env node
// The DESIGN.md gate's own test (asset manifest/design-md, verify command).
// Runs scripts/design-lint.mjs over the fixtures in fixtures/design-md/ and
// over the shipped template, asserting exit codes and that the output names
// the right fault. fixtures/design-md/expected.txt states the exact contract.
//
// Exit 0 when every assertion holds, 1 otherwise. No dependencies.

import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LINT = join(ROOT, 'scripts/design-lint.mjs');

let failed = 0;
function run(label, args, { exit, includes = [], notIncludes = [] }) {
  const r = spawnSync(process.execPath, [LINT, ...args], { encoding: 'utf8' });
  const out = `${r.stdout}${r.stderr}`;
  const problems = [];
  if (r.status !== exit) problems.push(`expected exit ${exit}, got ${r.status}`);
  for (const s of includes) {
    if (!out.includes(s)) problems.push(`output does not name: ${s}`);
  }
  for (const s of notIncludes) {
    if (out.includes(s)) problems.push(`output must not contain: ${s}`);
  }
  if (problems.length) {
    failed++;
    console.error(`✖ ${label}`);
    for (const p of problems) console.error(`  ${p}`);
    console.error(`  --- output ---\n${out.split('\n').map((l) => `  | ${l}`).join('\n')}`);
  } else {
    console.log(`✓ ${label}`);
  }
}

// 1. the shipped skeleton is lint-clean
run('template (assets/manifest/design-md/template.md) is clean',
  ['assets/manifest/design-md/template.md'],
  { exit: 0, includes: ['clean.'], notIncludes: ['✖'] });

// 2. valid fixture passes
run('valid fixture passes',
  ['fixtures/design-md/valid/DESIGN.md'],
  { exit: 0, includes: ['20 token(s) declared, 20 reference(s)'], notIncludes: ['✖'] });

// 3. missing-field fails naming the field
run('missing-field fixture fails naming brief.success_criterion',
  ['fixtures/design-md/missing-field/DESIGN.md'],
  { exit: 1, includes: ['[brief-field]', 'brief.success_criterion'] });

// 4. contrast-fail fails naming the pair and its ratio
run('contrast-fail fixture fails naming the 3.10:1 pair',
  ['fixtures/design-md/contrast-fail/DESIGN.md'],
  { exit: 1, includes: ['[contrast]', 'components.button-chip', '3.10:1', '4.5:1'] });

// 5. utilisation-fail fails: a brief answer present but never landed
run('utilisation-fail fixture fails naming brief.tone unlanded',
  ['fixtures/design-md/utilisation-fail/DESIGN.md'],
  { exit: 1, includes: ['[utilisation]', 'brief.tone', 'no landing field'] });

// 6. usage: no path and no DESIGN.md in the working directory → exit 2
{
  const r = spawnSync(process.execPath, [LINT], { encoding: 'utf8', cwd: ROOT });
  const out = `${r.stdout}${r.stderr}`;
  if (r.status === 2 && out.includes('Usage:') && out.includes('pass a path')) {
    console.log('✓ usage without a path exits 2 (no DESIGN.md in the working directory)');
  } else {
    failed++;
    console.error('✖ usage without a path exits 2 (no DESIGN.md in the working directory)');
    console.error(`  exit ${r.status}; output:\n${out.split('\n').map((l) => `  | ${l}`).join('\n')}`);
  }
}

if (failed) {
  console.error(`\n${failed} design-gate assertion(s) failed.`);
  process.exit(1);
}
console.log('\ndesign gate: all assertions hold.');
