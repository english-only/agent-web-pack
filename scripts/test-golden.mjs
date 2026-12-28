#!/usr/bin/env node
// Golden corpus runner — the deterministic scoring harness.
//
//   node scripts/test-golden.mjs            # score every page against its answer key
//
// For each page in tests/golden/pages/ (keyed by tests/golden/answers.json):
//   - clean controls (expectFail: false): measure must exit 0 with zero FAIL lines.
//   - defect pages (expectFail: true): every mustFlag keyword must appear in the FAIL output.
//     Incidental failures are expected on broken pages and are not asserted.
//   - provenance entries: check-provenance must exit 1.
//   - scopes entries: check-scope-dodges must exit 1.
// Exits 0 when every assertion holds, 1 otherwise. Slow: it spawns a browser per page.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GOLDEN = join(HERE, '..', 'tests', 'golden');
const PAGES = join(GOLDEN, 'pages');
const answers = JSON.parse(readFileSync(join(GOLDEN, 'answers.json'), 'utf8'));

const ids = readdirSync(PAGES).filter((n) => statSync(join(PAGES, n)).isDirectory()).sort();
let failed = 0;
const line = (ok, m) => console.log(`${ok ? '✓' : '✖'} ${m}`);

// Orphan check: every page has an answer, every answer has a page.
for (const id of ids) if (!answers[id]) { failed++; line(false, `${id}: no answer key`); }
for (const id of Object.keys(answers)) if (!ids.includes(id)) { failed++; line(false, `answer key ${id}: no page`); }
if (ids.length < 20) { failed++; line(false, `corpus has ${ids.length} pages — 20 minimum (SPEC §13)`); }

const runMeasure = (page) => {
  const r = spawnSync(process.execPath, [join(HERE, 'measure.mjs'), page, '--seo'], { encoding: 'utf8' });
  const fails = (r.stdout || '').split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.trim());
  return { exit: r.status, fails };
};

for (const id of ids) {
  const key = answers[id];
  const page = join(PAGES, id, key.measure ? 'index.html' : 'report.md');
  if (!existsSync(page)) { failed++; line(false, `${id}: entry file missing (${page})`); continue; }

  // measure — only when the page has one. A report page is scored by the scope checker alone.
  if (key.measure) {
  const m = runMeasure(page);
  if (!key.measure.expectFail) {
    if (m.exit !== 0 || m.fails.length > 0) {
      failed++; line(false, `${id}: clean control broke — ${m.fails.slice(0, 3).join(' | ')}`);
    } else line(true, `${id}: clean control passes`);
  } else {
    const missing = key.measure.mustFlag.filter((kw) => !m.fails.some((f) => f.includes(kw)));
    if (m.exit === 0) { failed++; line(false, `${id}: measure exited 0 — the planted defect was not flagged`); }
    else if (missing.length) { failed++; line(false, `${id}: planted defect not flagged — missing ${missing.join(', ')} in [${m.fails.slice(0, 3).join(' | ')}]`); }
    else line(true, `${id}: ${m.fails.length} failure(s), planted defect flagged (${key.measure.mustFlag.join(', ')})`);
  }
  }

  // provenance
  if (key.provenance) {
    const r = spawnSync(process.execPath, [join(HERE, 'check-provenance.mjs'), page], { encoding: 'utf8' });
    const ok = key.provenance.expectFail ? r.status === 1 : r.status === 0;
    if (ok) line(true, `${id}: provenance ${key.provenance.expectFail ? 'flags the fabrication' : 'passes'}`);
    else { failed++; line(false, `${id}: provenance exit ${r.status} — expected ${key.provenance.expectFail ? 1 : 0}`); }
  }

  // scopes
  if (key.scopes) {
    const r = spawnSync(process.execPath, [join(HERE, 'check-scope-dodges.mjs'), page], { encoding: 'utf8' });
    const ok = key.scopes.expectFail ? r.status === 1 : r.status === 0;
    if (ok) line(true, `${id}: scope checker ${key.scopes.expectFail ? 'flags the dodge' : 'passes'}`);
    else { failed++; line(false, `${id}: scope checker exit ${r.status} — expected ${key.scopes.expectFail ? 1 : 0}`); }
  }
}

if (failed) {
  console.error(`\n${failed} golden-corpus check(s) failed.`);
  process.exit(1);
}
console.log(`\nGolden corpus: ${ids.length} pages, every planted defect flagged, clean controls spotless.`);
