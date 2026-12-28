#!/usr/bin/env node
// Run scripts/verify-motion.mjs over every motion asset and print one line
// per asset. Exits non-zero when any asset fails.
//
//   node scripts/test-motion.mjs

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const MOTION = join(ROOT, 'assets', 'motion');

const ids = existsSync(MOTION)
  ? readdirSync(MOTION)
      .filter(
        (d) =>
          statSync(join(MOTION, d)).isDirectory() &&
          existsSync(join(MOTION, d, 'asset.json')),
      )
      .sort()
  : [];

if (ids.length === 0) {
  console.error('no motion assets found under assets/motion/');
  process.exit(2);
}

let failed = 0;
for (const id of ids) {
  const run = spawnSync(
    process.execPath,
    [join(HERE, 'verify-motion.mjs'), join('assets', 'motion', id), '--json'],
    { cwd: ROOT, encoding: 'utf8' },
  );
  let ok = run.status === 0;
  let detail = `exit ${run.status}`;
  try {
    const json = JSON.parse(run.stdout);
    ok = ok && json.ok === true;
    detail = `${json.pass}/${json.total} checks`;
  } catch {
    ok = false;
    detail = `no JSON verdict (${detail})`;
  }
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  motion/${id} — ${detail}`);
  if (!ok && run.stderr.trim()) console.error(run.stderr.trim());
}

console.log(failed ? `\n${failed} motion asset(s) failed.` : '\nAll motion assets verified.');
process.exit(failed ? 1 : 0);
