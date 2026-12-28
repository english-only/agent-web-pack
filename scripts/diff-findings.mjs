#!/usr/bin/env node
// Diff two measure.mjs JSON outputs and label each failing threshold as
// "pre-existing" (was failing before) or "introduced" (was passing before,
// now failing after). Lets a repair agent scope its done-claim with authority:
// only introduced failures are the agent's responsibility.
//
// Usage: node scripts/diff-findings.mjs <before.json> <after.json> [--json]
//
// Exit 0 on success, 1 on usage/IO errors, 2 if either file lacks findings.

import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const jsonOut = args.includes('--json');
const files = args.filter((a) => !a.startsWith('--'));

if (files.length !== 2) {
  console.error('usage: node scripts/diff-findings.mjs <before.json> <after.json> [--json]');
  process.exit(1);
}

let before, after;
try {
  before = JSON.parse(readFileSync(files[0], 'utf8'));
  after = JSON.parse(readFileSync(files[1], 'utf8'));
} catch (err) {
  console.error(`✖ cannot read input: ${err.message}`);
  process.exit(1);
}

if (!before.findings || !Array.isArray(before.findings)) {
  console.error(`✖ ${files[0]}: no findings array (did you run measure with --json?)`);
  process.exit(2);
}
if (!after.findings || !Array.isArray(after.findings)) {
  console.error(`✖ ${files[1]}: no findings array (did you run measure with --json?)`);
  process.exit(2);
}

// A failure is identified by its label (e.g. "LCP", "contrast", "type scale").
const beforeFailures = new Set(
  before.findings.filter((f) => !f.ok).map((f) => f.label)
);
const afterFailures = new Set(
  after.findings.filter((f) => !f.ok).map((f) => f.label)
);

const introduced = [];
const preExisting = [];

for (const label of afterFailures) {
  const detail = after.findings.find((f) => f.label === label && !f.ok)?.detail ?? '';
  if (beforeFailures.has(label)) {
    preExisting.push({ label, detail, status: 'pre-existing' });
  } else {
    introduced.push({ label, detail, status: 'introduced' });
  }
}

// Also report failures that were fixed (were failing before, now passing)
const fixed = [];
for (const label of beforeFailures) {
  if (!afterFailures.has(label)) {
    fixed.push({ label, status: 'fixed' });
  }
}

const result = {
  before: files[0],
  after: files[1],
  introduced,
  preExisting,
  fixed,
  summary: {
    introducedCount: introduced.length,
    preExistingCount: preExisting.length,
    fixedCount: fixed.length,
  },
};

if (jsonOut) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Diff: ${files[0]} → ${files[1]}`);
  console.log(`  introduced: ${introduced.length} failure(s) the agent caused`);
  console.log(`  pre-existing: ${preExisting.length} failure(s) the page already had`);
  console.log(`  fixed: ${fixed.length} failure(s) the agent resolved`);
  console.log();
  if (introduced.length) {
    console.log('Introduced (agent responsibility):');
    for (const f of introduced) console.log(`  ✖ ${f.label} — ${f.detail}`);
    console.log();
  }
  if (preExisting.length) {
    console.log('Pre-existing (not the agent responsibility):');
    for (const f of preExisting) console.log(`  ⚠ ${f.label} — ${f.detail}`);
    console.log();
  }
  if (fixed.length) {
    console.log('Fixed by this run:');
    for (const f of fixed) console.log(`  ✓ ${f.label}`);
    console.log();
  }
}

process.exit(0);
