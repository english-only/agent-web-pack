#!/usr/bin/env node
// Does the measurement actually catch a bad page?
//
// A checker that reports nothing is indistinguishable from a page with no problems. This runs
// measure.mjs against the fixture, which is deliberately bad, and asserts the specific faults
// we recorded by hand are still being found. If one stops appearing, the detector regressed —
// not the fixture.
//
// The exit code is part of the verdict: findings printed with an exit 0 would let a measure
// hacked to always pass through the whole gate. Every run on a broken fixture must exit
// non-zero as well as name the faults.

import { spawnSync } from 'node:child_process';

const FIXTURE = 'fixtures/generic-landing/.work/blue-star/index.html';

// Written by hand from the before-state, not from the tool's output.
const expected = [
  '1440px contrast',
  '1440px spacing tiers',
  '1440px headings',
  '1440px heading order',
  '1440px placeholder content',
  '1440px form labels',
  '1440px reduced motion',
  '390px tap targets',
  '390px placeholder content',
];

// measure exits 1 on a broken fixture, and the exit code is asserted, not swallowed: a
// measure that always exits 0 must fail here even if it keeps printing the findings.
const proc = spawnSync(process.execPath, ['scripts/measure.mjs', FIXTURE, '--json'], {
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
});
const raw = proc.stdout || '';

if (proc.status === 0) {
  console.error('✖ measure exited 0 on a deliberately broken fixture — findings printed but the exit code claimed a pass');
  process.exit(1);
}
if (proc.status !== 1) {
  console.error(`✖ measure did not exit 1 on a broken fixture (got ${proc.status}) and produced no usable output`);
  process.exit(1);
}

let report;
try {
  report = JSON.parse(raw);
} catch {
  console.error('✖ measure did not produce parseable JSON');
  process.exit(1);
}

if (!report.findings?.length) {
  console.error('✖ measure found nothing on a deliberately broken fixture');
  process.exit(1);
}

const found = new Set(report.findings.filter((f) => !f.ok).map((f) => f.label));
const missing = expected.filter((label) => !found.has(label));

if (missing.length) {
  for (const m of missing) console.error(`✖ expected finding not reported: ${m}`);
  console.error(`\n${missing.length} of ${expected.length} expected fault(s) went undetected.`);
  process.exit(1);
}

// Two more fixtures, so the detector is proven across more than one kind of fault.
const extra = [
  ['fixtures/broken-mobile/index.html', '--width', '390', ['390px overflow', '390px tap targets']],
  ['fixtures/dead-form/index.html', '--width', '1440', ['1440px form labels']],
];

for (const [file, flag, value, labels] of extra) {
  const proc2 = spawnSync(process.execPath, ['scripts/measure.mjs', file, flag, value, '--json'], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  const out = proc2.stdout || '';
  if (proc2.status !== 1) {
    console.error(`✖ ${file}: expected exit 1 on a broken fixture, got ${proc2.status}`);
    process.exit(1);
  }
  let report2;
  try {
    report2 = JSON.parse(out);
  } catch {
    console.error(`✖ ${file}: measure produced no parseable output`);
    process.exit(1);
  }
  const found2 = new Set(report2.findings.filter((f) => !f.ok).map((f) => f.label));
  const missing2 = labels.filter((l) => !found2.has(l));
  if (missing2.length) {
    for (const m of missing2) console.error(`✖ ${file}: expected finding not reported: ${m}`);
    process.exit(1);
  }
}

console.log(`✓ self-test: ${expected.length} known faults detected on the landing fixture, exit 1`);
console.log(`✓ self-test: mobile overflow and form labels detected on their fixtures, exit 1`);
