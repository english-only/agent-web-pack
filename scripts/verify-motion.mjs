#!/usr/bin/env node
// Verify one motion asset's demo in a real browser.
//
//   node scripts/verify-motion.mjs assets/motion/<id> [--json]
//
// The motion contract (rulesets/thresholds.json → motion) is that a reduced-
// motion user gets a static page. This proves it, per asset:
//   1. with prefers-reduced-motion: reduce emulated, ZERO elements carry a
//      non-zero transition or animation duration — the same detection
//      scripts/measure.mjs uses (computed transitionDuration +
//      animationDuration per element), tightened from "> 0.2s" to "> 0",
//      plus ::before/::after so pseudo-element motion cannot hide;
//   2. with motion allowed, at least one element (or pseudo-element) moves;
//   3. no console errors and no uncaught page errors;
//   4. exactly one h1 and no horizontal overflow (>2px tolerance) at 390px.
//
// No new dependencies: puppeteer is already in the pack; the local static
// server and the headless launch follow scripts/measure.mjs. Exits 0/1.

import puppeteer from 'puppeteer';
import { createServer, } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OVERFLOW_TOLERANCE_PX = 2; // rulesets/thresholds.json → overflow.maxPx

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
};

const args = process.argv.slice(2);
const dirArg = args.find((a) => !a.startsWith('--'));
const jsonOut = args.includes('--json');

if (!dirArg) {
  console.error('usage: node scripts/verify-motion.mjs assets/motion/<id> [--json]');
  process.exit(2);
}

const dir = resolve(dirArg);
const demo = join(dir, 'demo.html');
if (!existsSync(demo) || !statSync(demo).isFile()) {
  console.error(`no demo.html in ${dirArg}`);
  process.exit(2);
}

// Same file-serving pattern as measure.mjs: localhost, correct MIME, no cache.
const root = dir;
const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/demo.html';
  if (path === '/favicon.ico') {
    res.writeHead(204).end(); // Chrome asks automatically; a 404 here would read as a console error
    return;
  }
  const fp = resolve(join(root, path));
  if (!fp.startsWith(resolve(root)) || !existsSync(fp) || !statSync(fp).isFile()) {
    res.writeHead(404).end('not found');
    return;
  }
  res.writeHead(200, {
    'content-type': MIME[extname(fp).toLowerCase()] || 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/demo.html`;

// In-page detection, evaluated as an IIFE (puppeteer evaluates a string as an
// expression): elements and their pseudo-elements, computed durations only —
// the same source of truth measure.mjs reads, extended to pseudos.
const MOVING_PROBE = `
  (() => {
    const nonZero = (cs) =>
      [cs.transitionDuration, cs.animationDuration]
        .join(',').split(',').map(parseFloat).filter(Boolean).length;
    let n = 0;
    for (const el of document.querySelectorAll('*')) {
      n += nonZero(getComputedStyle(el));
      n += nonZero(getComputedStyle(el, '::before'));
      n += nonZero(getComputedStyle(el, '::after'));
    }
    return n;
  })()
`;

const browser = await puppeteer.launch({
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    // Headless reports no pointing device by default, so (hover: hover) and
    // (pointer: fine) never match and the pointer-gated recipes look inert.
    // These blink settings give the test browser a desktop-like fine pointer,
    // matching the environment the demos target.
    '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4',
  ],
  headless: 'new',
});

const errors = [];
const check = (ok, id, detail) => checks.push({ id, ok: Boolean(ok), detail });
const checks = [];
const listen = (page) => {
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
};

// -- Motion allowed, phone width: motion present, one h1, no overflow -------
const phone = await browser.newPage();
phone.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
listen(phone);
await phone.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
await new Promise((r) => setTimeout(r, 1200)); // let load animations finish
const phoneState = await phone.evaluate(`
  (() => ({
    h1: document.querySelectorAll('h1').length,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    moving: ${MOVING_PROBE},
  }))()
`);
await phone.close();

check(phoneState.moving > 0, 'motion-when-allowed', `${phoneState.moving} element(s) with a non-zero duration`);
check(phoneState.h1 === 1, 'single-h1', `${phoneState.h1} h1 element(s)`);
check(
  phoneState.overflow <= OVERFLOW_TOLERANCE_PX,
  'no-overflow-390',
  `${phoneState.overflow}px wider than the 390px viewport`,
);

// -- Reduced motion: zero moving elements, guards see the emulation ---------
const reduced = await browser.newPage();
reduced.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
listen(reduced);
await reduced.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await reduced.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
await new Promise((r) => setTimeout(r, 400));
const reducedState = await reduced.evaluate(`
  (() => ({
    moving: ${MOVING_PROBE},
    reduceSeen: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }))()
`);
await reduced.close();
await browser.close();
server.close();

check(reducedState.reduceSeen, 'reduce-emulated', `matchMedia sees reduce: ${reducedState.reduceSeen}`);
check(reducedState.moving === 0, 'zero-motion-reduced', `${reducedState.moving} element(s) still carry durations`);
check(errors.length === 0, 'no-console-errors', errors.length ? errors.join('; ') : 'console clean');

const passed = checks.filter((c) => c.ok).length;
const result = {
  asset: basename(dir),
  demo: dirArg,
  checks,
  pass: passed,
  total: checks.length,
  ok: passed === checks.length,
};

if (jsonOut) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const c of checks) {
    console.log(`${c.ok ? '✓' : '✖'} ${c.id} — ${c.detail}`);
  }
  console.log(`\n${passed}/${checks.length} check(s) passed for ${dirArg}.`);
}

process.exit(result.ok ? 0 : 1);
