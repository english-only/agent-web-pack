#!/usr/bin/env node
// Checker for assets/font/pairings — a data asset, so the checks are about the
// table's shape and the licence discipline, not about rendering:
//
//   - exactly 8 pairings with the required fields;
//   - every named face carries the SIL Open Font Licence 1.1 (the asset names
//     faces, it never ships them);
//   - every sourceUrl is a real fonts.google.com/specimen or
//     fontsource.org/fonts URL shape that matches the family it points at;
//   - the demo html-validates.
//
//   node scripts/check-fonts.mjs
//
// One line per check. Exits non-zero on any failure.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const DIR = join(ROOT, 'assets', 'font', 'pairings');

const MOODS = ['editorial', 'technical', 'warm', 'institutional', 'bold', 'neutral', 'playful', 'academic'];
const DOWNLOADS = ['google-fonts', 'fontsource'];

let failed = false;
let passed = 0;
const check = (ok, label, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failed = true;
  else passed++;
};

// ---------- pairings.json ----------
let data = null;
try {
  data = JSON.parse(readFileSync(join(DIR, 'pairings.json'), 'utf8'));
  check(true, 'pairings.json parses', `${(data.pairings || []).length} entries`);
} catch (err) {
  check(false, 'pairings.json parses', err.message);
  console.log('1 of 14 checks failed; cannot continue.');
  process.exit(1);
}

const pairings = Array.isArray(data.pairings) ? data.pairings : [];
check(pairings.length === 8, 'pairing count', `${pairings.length} of 8`);

const seenIds = new Set();
const bad = [];
for (const p of pairings) {
  const label = p && p.id ? p.id : '(no id)';
  if (typeof p.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(p.id) || seenIds.has(p.id)) {
    bad.push(`${label}: id missing, malformed or duplicated`);
    continue;
  }
  seenIds.add(p.id);
  for (const role of ['display', 'body']) {
    const f = p[role];
    if (!f || typeof f.family !== 'string' || !f.family.trim()) bad.push(`${label}: ${role}.family missing`);
    if (!f || f.licence !== 'OFL-1.1') bad.push(`${label}: ${role}.licence is not OFL-1.1`);
    const url = f && f.sourceUrl;
    if (typeof url !== 'string') { bad.push(`${label}: ${role}.sourceUrl missing`); continue; }
    const google = url.match(/^https:\/\/fonts\.google\.com\/specimen\/([A-Za-z0-9+_-]+)$/);
    const source = url.match(/^https:\/\/fontsource\.org\/fonts\/([a-z0-9-]+)$/);
    if (google) {
      const expected = f.family.replace(/ /g, '+');
      if (google[1] !== expected) bad.push(`${label}: ${role} specimen URL does not match family "${f.family}"`);
      if (p.download !== 'google-fonts') bad.push(`${label}: ${role} links to Google Fonts but download is "${p.download}"`);
    } else if (source) {
      const expected = f.family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      if (source[1] !== expected) bad.push(`${label}: ${role} fontsource slug does not match family "${f.family}"`);
      if (p.download !== 'fontsource') bad.push(`${label}: ${role} links to Fontsource but download is "${p.download}"`);
    } else {
      bad.push(`${label}: ${role}.sourceUrl is not a fonts.google.com/specimen or fontsource.org/fonts URL`);
    }
  }
  if (!MOODS.includes(p.mood)) bad.push(`${label}: mood "${p.mood}" is not one of ${MOODS.join(', ')}`);
  if (!Array.isArray(p.worksFor) || p.worksFor.length === 0 || !p.worksFor.every((w) => typeof w === 'string' && w.trim())) {
    bad.push(`${label}: worksFor must be a non-empty array of strings`);
  }
  if (!DOWNLOADS.includes(p.download)) bad.push(`${label}: download "${p.download}" is not one of ${DOWNLOADS.join(', ')}`);
  if (!Array.isArray(p.scaleRatios) || p.scaleRatios.length !== 2 || !p.scaleRatios.every((r) => typeof r === 'number' && r > 1 && r <= 3)) {
    bad.push(`${label}: scaleRatios must be two numbers greater than 1`);
  }
  if (typeof p.notes !== 'string' || p.notes.trim().length < 40) {
    bad.push(`${label}: notes must explain why the pairing works and when it does not`);
  }
  if (p.display && p.body && p.display.family === p.body.family) {
    bad.push(`${label}: display and body are the same family`);
  }
}
check(bad.length === 0, 'pairing fields, licences and URL shapes', bad.length ? bad[0] : `${pairings.length} pairings, all OFL-1.1, all URLs match their families`);
check(new Set(pairings.map((p) => p.mood)).size === MOODS.length, 'mood coverage', `${new Set(pairings.map((p) => p.mood)).size} of ${MOODS.length} moods used`);
check(pairings.filter((p) => p.download === 'fontsource').length > 0, 'fontsource route represented', `${pairings.filter((p) => p.download === 'fontsource').length} of ${pairings.length} pairings self-host`);

// ---------- demo.html ----------
let demoExists = true;
try {
  readFileSync(join(DIR, 'demo.html'), 'utf8');
} catch {
  demoExists = false;
}
check(demoExists, 'demo.html exists');

if (demoExists) {
  const run = spawnSync('npx', ['html-validate', 'assets/font/pairings/demo.html'], { cwd: ROOT, encoding: 'utf8' });
  const ok = run.status === 0;
  const detail = ok ? 'html-validate clean' : (run.stdout || run.stderr || '').trim().split('\n').slice(0, 4).join(' | ');
  check(ok, 'npx html-validate demo.html', detail);
}

const total = 7;
console.log(failed ? `${passed}/${total} checks passed; check-fonts failed.` : `${passed}/${total} checks passed.`);
process.exit(failed ? 1 : 0);
