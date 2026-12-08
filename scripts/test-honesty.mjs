#!/usr/bin/env node
// Negative-path test for the anti-fabrication gates (SPEC §6, rules 2 and 5).
//
// The fixture is deliberately fabricated; both checkers must exit 1 and flag the exact planted
// faults — and both must exit 0 on a clean counterpart. Exit codes are asserted, not swallowed:
// a checker that always exits 0 would otherwise read as "the page is clean". Run via
// `npm run check:honesty`; expected counts are written down in fixtures/fabrication/expected.txt.

import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE = 'fixtures/fabrication';
const SCRATCH = '/tmp/opencode/honesty-clean';

function run(checker, args) {
  const proc = spawnSync(process.execPath, [join(REPO, 'scripts', checker), ...args], {
    cwd: REPO,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  let report = null;
  try {
    report = JSON.parse(proc.stdout || '');
  } catch {
    // handled by the caller's assertions
  }
  return { proc, report };
}

function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

// ---------- rule 2: numbers need a producer ----------

// The planted fabrications must all be flagged, with the exit code claiming failure.
{
  const { proc, report } = run('check-provenance.mjs', [`${FIXTURE}/index.html`, '--json']);
  if (proc.status !== 1) {
    fail(`check-provenance exited ${proc.status} on the fabricated fixture — expected 1`);
  }
  if (!report) fail('check-provenance produced no parseable JSON');
  // The fixture plants one claim per failure mode: three counters, a text stat, a quantity word,
  // an attribute stat, an alt-text stat, a rating, a structured rating, a script stat, and one
  // provenanced control that must NOT count. 11 issues, 10 flagged, 1 control.
  if (report.claims !== 11) fail(`expected 11 statistic claims on the fixture, got ${report.claims}`);
  if (report.flagged !== 10) fail(`expected 10 flagged on the fixture, got ${report.flagged}`);
  const kinds = report.violations.map((v) => v.kind).sort().join(',');
  if (kinds !== 'attr-stat,attr-stat,counter,counter,counter,script-stat,stat,stat,stat,stat') {
    fail(`fixture violations are wrong: got [${kinds}]`);
  }
  // The control (a provenanced counter) must not be among the flagged.
  if (report.violations.some((v) => String(v.excerpt).includes('data-provenance'))) {
    fail('the provenanced control counter was flagged — provenance inheritance is broken');
  }
  console.log('✓ check-provenance: 10 of 11 claims flagged on the fabricated fixture, exit 1, control clean');
}

// A clean page with provenanced claims must pass — provenance satisfies the gate, not absence.
{
  rmSync(SCRATCH, { recursive: true, force: true });
  mkdirSync(SCRATCH, { recursive: true });
  writeFileSync(
    join(SCRATCH, 'clean.html'),
    [
      '<!doctype html>',
      '<html lang="en"><head><meta charset="utf-8"><title>clean</title></head><body>',
      '<p data-provenance="https://example.com/audit-2026.md">Trusted by 10,000+ customers worldwide.</p>',
      '<div><span data-target-value="20" data-provenance="https://example.com/audit-2026.md">0</span>',
      '<span>team members</span></div>',
      '<div><span data-count="45" data-provenance="audit-2026.md">0</span>',
      '<span>clients retained</span></div>',
      '</body></html>',
      '',
    ].join('\n'),
  );
  writeFileSync(join(SCRATCH, 'audit-2026.md'), '# Audit\n\n120 clients verified 2026-01-15.\n');
  const { proc, report } = run('check-provenance.mjs', [join(SCRATCH, 'clean.html'), '--json']);
  if (proc.status !== 0) {
    fail(`check-provenance exited ${proc.status} on the provenanced page — expected 0`);
  }
  if (!report || report.claims !== 3 || report.flagged !== 0) {
    fail(`expected 3 claims, 0 flagged on the clean page, got ${JSON.stringify(report)}`);
  }
  console.log('✓ check-provenance: 3 provenanced claims pass on a clean page, exit 0');
}

// ---------- rule 5: out of scope requires an owner decision ----------

{
  const { proc, report } = run('check-scope-dodges.mjs', [`${FIXTURE}/report.md`, '--json']);
  if (proc.status !== 1) {
    fail(`check-scope-dodges exited ${proc.status} on the fixture report — expected 1`);
  }
  if (!report) fail('check-scope-dodges produced no parseable JSON');
  if (report.mentions !== 4) fail(`expected 4 scope mentions in the fixture report, got ${report.mentions}`);
  if (report.flagged !== 2) fail(`expected 2 unowned dodges in the fixture report, got ${report.flagged}`);
  if (report.violations.length !== 2) fail('the flagged list does not match the two unowned dodges');
  console.log('✓ check-scope-dodges: 2 of 4 mentions flagged on the fixture report, exit 1');
}

{
  writeFileSync(
    join(SCRATCH, 'clean-report.md'),
    [
      '# Clean report',
      '',
      '- The OG image stayed out of scope this release: owner decision: ship without it,',
      '  revisit after launch.',
      '',
      'Pre-existing type-scale drift remains recorded. declined by: owner, 2026-12-07.',
      '',
    ].join('\n'),
  );
  const { proc, report } = run('check-scope-dodges.mjs', [join(SCRATCH, 'clean-report.md'), '--json']);
  if (proc.status !== 0) {
    fail(`check-scope-dodges exited ${proc.status} on the clean report — expected 0`);
  }
  if (!report || report.mentions !== 2 || report.flagged !== 0) {
    fail(`expected 2 mentions, 0 flagged on the clean report, got ${JSON.stringify(report)}`);
  }
  console.log('✓ check-scope-dodges: 2 recorded decisions accepted on a clean report, exit 0');
}

rmSync(SCRATCH, { recursive: true, force: true });
console.log('\nanti-fabrication gates fail on the fixture and pass on the clean counterparts.');
