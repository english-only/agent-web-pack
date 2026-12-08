#!/usr/bin/env node
// Triage must land the known fixtures in the right bands, or the score is lying about the
// pack. Runs the real instruments, so it is slow — verify:full only.
//
//   node scripts/test-triage.mjs

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TRIAGE = join(HERE, 'triage.mjs');
const BLUE = join(HERE, '..', 'fixtures', 'generic-landing', '.work', 'blue-star', 'index.html');
const MOBILE = join(HERE, '..', 'fixtures', 'broken-mobile', 'index.html');
const SAMPLE = join(HERE, '..', 'samples', 'landing', 'index.html');

const findings = [];
const check = (ok, label, detail) => findings.push({ ok: Boolean(ok), label, detail });

const triage = (target) =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [TRIAGE, target, '--json'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (c) => (out += c));
    child.on('close', (code) => resolve({ code, json: out }));
  });

// The three page cases run in parallel; the malformed-arg case is instant.
const [blue, mobile, sample, usage] = await Promise.all([
  triage(BLUE),
  triage(MOBILE),
  triage(SAMPLE),
  new Promise((resolve) => {
    const child = spawn(process.execPath, [TRIAGE], { stdio: ['ignore', 'pipe', 'pipe'] });
    child.on('close', (code) => resolve(code));
  }),
]);

check(usage === 2, 'malformed arg exits 2', `no target given → exit ${usage}, expected 2`);

// 1. The generic landing fixture: 39 broken thresholds and "John Doe" placeholder content.
//    It needs fetch.sh to have run; if the fetched copy is missing, the case cannot run.
if (!existsSync(BLUE)) {
  console.log('SKIP  generic-landing — fixtures/generic-landing/.work/blue-star is missing; run fixtures/generic-landing/fetch.sh first');
} else {
  let d = null;
  try {
    d = JSON.parse(blue.json);
  } catch {
    check(false, 'generic-landing verdict', `triage produced no JSON (exit ${blue.code})`);
  }
  if (d) {
    check(d.verdict === 'rebuild', 'generic-landing verdict is rebuild', `${d.score} points → ${d.verdict}`);
    check(d.signals.placeholderTells > 0, 'generic-landing placeholder tells counted', `${d.signals.placeholderTells} tell(s)`);
    check(d.reasons.some((r) => r.weight === 'high'), 'generic-landing reasons include high-weight signals', `${d.reasons.length} reason(s)`);
  }
}

// 2. The broken-mobile fixture: overflow and dead-small tap targets. At least restyle.
{
  let d = null;
  try {
    d = JSON.parse(mobile.json);
  } catch {
    check(false, 'broken-mobile verdict', `triage produced no JSON (exit ${mobile.code})`);
  }
  if (d) {
    check(d.verdict === 'restyle' || d.verdict === 'rebuild', 'broken-mobile is at least restyle', `${d.score} points → ${d.verdict}`);
    check(d.signals.tapTargetsUnder44 > 0, 'broken-mobile tap-target signal fires', `${d.signals.tapTargetsUnder44} target(s) under 44px`);
    check(d.signals.overflowPx > 0, 'broken-mobile overflow signal fires', `${d.signals.overflowPx}px`);
    check(d.reasons.some((r) => /tap targets/.test(r.signal)), 'broken-mobile reasons name tap targets', d.reasons.map((r) => r.signal).join(', '));
    check(d.reasons.some((r) => /broken measure findings/.test(r.signal) && /overflow/.test(r.detail)), 'broken-mobile reasons name overflow', 'overflow finding is in the broken-findings detail');
  }
}

// 3. The sample landing page passes measure, so it must score repair. If it scores higher,
//    say why in full rather than fudging anything — the honest failure is the point of the test.
{
  let d = null;
  try {
    d = JSON.parse(sample.json);
  } catch {
    check(false, 'samples/landing verdict', `triage produced no JSON (exit ${sample.code})`);
  }
  if (d && d.verdict !== 'repair') {
    console.log(`WHY  samples/landing scored ${d.score} (${d.verdict}), not repair:`);
    for (const r of d.reasons) console.log(`  ${r.signal} — count ${r.count}, +${r.points} — ${r.detail || ''}`);
  }
  check(d && d.verdict === 'repair', 'samples/landing verdict is repair', d ? `${d.score} points → ${d.verdict}` : 'no JSON');
}

let failed = 0;
for (const f of findings) {
  console.log(`${f.ok ? 'PASS' : 'FAIL'}  ${f.label}${f.detail ? ` — ${f.detail}` : ''}`);
  if (!f.ok) failed++;
}
process.exit(failed ? 1 : 0);
