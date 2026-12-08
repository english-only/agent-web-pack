#!/usr/bin/env node
// The design score must separate the pack's own sample from a template-grade page, and must
// move the right way under a known defect — or the number is lying about the pack. Runs the
// real scorer (measure + perf + provenance + structural pass), so it is slow: verify:full only.
//
//   node scripts/test-design-score.mjs
//
// Cases:
//   1. samples/landing — the pack's built-to-standard sample, expect a high score (≥85).
//   2. the generic Tailwind fixture (if fetched) — placeholder-driven template, expect <40.
//   3. a copy of the sample with ONE defect (a broken small-type scale), built in
//      /tmp/opencode and never committed — expect the score to drop by ≥10.

import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SCORER = join(HERE, 'design-score.mjs');
const SAMPLE = join(ROOT, 'samples', 'landing', 'index.html');
const BLUE = join(ROOT, 'fixtures', 'generic-landing', '.work', 'blue-star', 'index.html');
const TMP = '/tmp/opencode/design-score-defect';
const BASELINE = join(TMP, 'baseline', 'index.html');
const DEFECT = join(TMP, 'defect', 'index.html');

const findings = [];
const check = (ok, label, detail) => findings.push({ ok: Boolean(ok), label, detail });

// Build the defect pair: two identical copies of the sample; the second gets one injected
// defect — a broken small-type scale (12px body copy, sub-1.15 steps). One CSS block, one
// decision, nothing else touched.
try {
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(join(TMP, 'baseline'), { recursive: true });
  mkdirSync(join(TMP, 'defect'), { recursive: true });
  for (const dir of ['baseline', 'defect']) {
    cpSync(join(ROOT, 'samples', 'landing', 'index.html'), join(TMP, dir, 'index.html'));
    cpSync(join(ROOT, 'samples', 'landing', 'style.css'), join(TMP, dir, 'style.css'));
  }
  const defectCss = `<style>
  /* ONE defect: a broken small-type scale — body copy at 12px with sub-1.15 steps. */
  p { font-size: 12px; line-height: 2.2; }
  .lede { font-size: 13px; }
  .brand { font-size: 14px; }
  h3 { font-size: 15px; }
</style>`;
  const html = readFileSync(DEFECT, 'utf8').replace('</head>', `${defectCss}\n</head>`);
  writeFileSync(DEFECT, html);
} catch (e) {
  console.error(`test-design-score: cannot build fixtures in ${TMP} (${e.message})`);
  process.exit(1);
}

const score = (target) =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [SCORER, target, '--json'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (c) => (out += c));
    child.on('close', (code) => {
      try {
        resolve({ code, json: JSON.parse(out) });
      } catch {
        resolve({ code, json: null });
      }
    });
  });

const [sample, blue, baseline, defect, usage] = await Promise.all([
  score(SAMPLE),
  existsSync(BLUE) ? score(BLUE) : Promise.resolve(null),
  score(BASELINE),
  score(DEFECT),
  new Promise((resolve) => {
    const child = spawn(process.execPath, [SCORER], { stdio: ['ignore', 'pipe', 'pipe'] });
    child.on('close', (code) => resolve(code));
  }),
]);

const split = (d) => `measured ${d.weights.measured} · craft ${d.weights.craft}` + (d.weights.unmeasured ? ` · unmeasured ${d.weights.unmeasured}` : '');
const describe = (d) => (d ? `${d.total}/${d.of} (${split(d)}) — ${d.band}` : 'no JSON');

check(usage === 2, 'malformed arg exits 2', `no target given → exit ${usage}, expected 2`);

check(sample.json !== null, 'sample produced JSON', sample.json ? 'ok' : `exit ${sample.code}`);
check(baseline.json !== null, 'baseline copy produced JSON', baseline.json ? 'ok' : `exit ${baseline.code}`);
check(defect.json !== null, 'defect copy produced JSON', defect.json ? 'ok' : `exit ${defect.code}`);
if (!sample.json || !baseline.json || !defect.json) {
  for (const f of findings) console.log(`${f.ok ? 'PASS' : 'FAIL'}  ${f.label}${f.detail ? ` — ${f.detail}` : ''}`);
  process.exit(1);
}

console.log(`sample    ${describe(sample.json)}`);
console.log(`blue-star ${blue ? describe(blue.json) : 'SKIP — fixture not fetched'}`);
console.log(`baseline  ${describe(baseline.json)}`);
console.log(`defect    ${describe(defect.json)}`);

// 1. The pack's own sample reads as art-directed.
check(sample.json.total >= 85, 'samples/landing scores ≥85', describe(sample.json));

// 2. The generic template sits in the template-grade band.
if (!blue) {
  console.log('SKIP  blue-star — fixtures/generic-landing/.work/blue-star is missing; run fixtures/generic-landing/fetch.sh first');
} else if (blue.json) {
  check(blue.json.total < 40, 'blue-star scores <40', describe(blue.json));
} else {
  check(false, 'blue-star produced JSON', `exit ${blue.code}`);
}

// 3. The copy behaves like the original, and the one defect costs ≥10 points.
check(baseline.json.total >= 85, 'baseline copy scores ≥85', describe(baseline.json));
check(Math.abs(baseline.json.total - sample.json.total) <= 2, 'baseline copy matches the sample within 2', `sample ${sample.json.total} vs copy ${baseline.json.total}`);
check(defect.json.total < baseline.json.total, 'defect scores below baseline', `${defect.json.total} < ${baseline.json.total}`);
check(baseline.json.total - defect.json.total >= 10, 'the single defect costs ≥10 points', `drop of ${baseline.json.total - defect.json.total}`);
const dropped = defect.json.dimensions.filter((d, i) => d.score < baseline.json.dimensions[i].score).map((d) => d.key);
check(dropped.every((k) => k === 'typography'), 'the defect lands only in typography', `dropped: ${dropped.join(', ') || 'none'}`);
check(defect.json.dimensions.some((d) => d.key === 'typography' && d.checks.some((c) => !c.pass)), 'defect typography has failing checks', 'typography checks inspected');

let failed = 0;
for (const f of findings) {
  console.log(`${f.ok ? 'PASS' : 'FAIL'}  ${f.label}${f.detail ? ` — ${f.detail}` : ''}`);
  if (!f.ok) failed++;
}
process.exit(failed ? 1 : 0);
