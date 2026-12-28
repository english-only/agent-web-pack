#!/usr/bin/env node
// Test the a11y/layouts asset.
//
//   node scripts/test-a11y-patterns.mjs
//
// Checks, per pattern file, that the accessibility attributes the pattern
// exists to teach are actually present in the markup, then validates
// demo.html with html-validate and scripts/measure.mjs at the default widths
// and at --width 390. Prints one line per check; exits non-zero on any
// failure. No new dependencies: html-validate and puppeteer are already in
// the pack.

import { readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(ROOT, 'assets', 'a11y', 'layouts');

let failed = 0;
const fail = (label, message) => {
  failed++;
  console.log(`✖ ${label} — ${message}`);
};
const pass = (label) => console.log(`✓ ${label}`);

// ---------------------------------------------------------------- patterns ---

const patterns = [
  {
    file: 'skip-link.html',
    must: [
      ['skip link', /<a[^>]*class="[^"]*skip-link[^"]*"[^>]*href="#main"/],
      ['main target', /<main[^>]*id="main"[^>]*tabindex="-1"/],
    ],
  },
  {
    file: 'error-summary.html',
    must: [['alert role', /role="alert"/], ['focusable summary', /tabindex="-1"/], ['described errors', /aria-describedby/]],
  },
  {
    file: 'focus-trap.html',
    must: [['native dialog', /<dialog[^>]*aria-modal="true"/], ['modal open', /showModal\(\)/], ['escape restore', /addEventListener\('close'/]],
  },
  {
    file: 'nav-menu.html',
    must: [['expanded state', /aria-expanded="false"/], ['controlled list', /aria-controls="primary-menu"/], ['hidden list', /<ul[^>]*id="primary-menu"[^>]*hidden/]],
  },
];

for (const { file, must } of patterns) {
  const path = join(DIR, file);
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    fail(file, 'file missing');
    continue;
  }
  for (const [label, re] of must) {
    if (re.test(text)) pass(`${file}: ${label}`);
    else fail(`${file}: ${label}`, `expected ${re} in ${file}`);
  }
}

// ------------------------------------------------------------------- demo ---

const demo = join(DIR, 'demo.html');
if (!statSync(demo, { throwIfNoEntry: false })?.isFile()) {
  fail('demo', 'demo.html missing');
} else {
  // html-validate on the demo and every pattern file.
  try {
    execFileSync('npx', ['html-validate', join(DIR, 'demo.html'), ...patterns.map((p) => join(DIR, p.file))], {
      cwd: ROOT,
      stdio: 'pipe',
    });
    pass('html-validate: demo + patterns');
  } catch (err) {
    fail('html-validate', String(err.stdout || err.message));
  }

  // measure at the default widths (1440/390/320) — the same command the
  // asset.json verify entry names.
  const runMeasure = (args, label) => {
    try {
      const out = execFileSync('node', ['scripts/measure.mjs', 'assets/a11y/layouts/demo.html', ...args], {
        cwd: ROOT,
        stdio: 'pipe',
      });
      const text = String(out);
      if (/No measurable threshold broken\./.test(text)) pass(`measure ${label}`);
      else fail(`measure ${label}`, text.split('\n').filter((l) => l.startsWith('FAIL')).join(' | ') || 'no clean verdict');
    } catch (err) {
      fail(`measure ${label}`, String(err.stdout || err.message).trim().split('\n').filter((l) => l.startsWith('FAIL')).join(' | '));
    }
  };
  runMeasure([], 'default widths');
  runMeasure(['--width', '390'], 'width 390');
}

// ----------------------------------------------------------------- verdict ---

console.log(failed === 0 ? '\na11y/layouts: all checks pass' : `\na11y/layouts: ${failed} check(s) failed`);
process.exit(failed === 0 ? 0 : 1);
