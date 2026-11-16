#!/usr/bin/env node
// Does the measurement actually catch a bad page?
//
// A checker that reports nothing is indistinguishable from a page with no problems. This runs
// measure.mjs against the fixture, which is deliberately bad, and asserts the specific faults
// we recorded by hand are still being found. If one stops appearing, the detector regressed —
// not the fixture.

import { execFileSync } from 'node:child_process';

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

let raw;
try {
  raw = execFileSync('node', ['scripts/measure.mjs', FIXTURE, '--json'], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
} catch (err) {
  // measure exits non-zero when it finds problems, which is the entire point here.
  raw = err.stdout;
}

if (!raw) {
  console.error('✖ measure produced no output — the script itself is broken');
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

console.log(`✓ self-test: ${expected.length} known faults detected on the fixture`);
