#!/usr/bin/env node
// Measure what loads and when.
//
//   node scripts/perf.mjs <url|file> [--width 1440] [--json] [--thresholds rulesets/thresholds.json]
//
// Reports the numbers the performance skills talk about — TTFB, FCP, LCP, CLS, transfer size,
// JS weight, and INP — from a cold cache, at one viewport. INP is measured by clicking
// clickable elements and recording the Event Timing API duration for each pointer interaction.
//
// Exits non-zero when a budget in rulesets/thresholds.json is exceeded.

import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const args = process.argv.slice(2);
const target = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
const jsonOut = args.includes('--json');
const width = Number(args[args.indexOf('--width') + 1]) || 1440;

if (!target) {
  console.error('usage: node scripts/perf.mjs <url|file> [--width 1440] [--json] [--thresholds rulesets/thresholds.json]');
  process.exit(2);
}

const thresholdsFlag = args.indexOf('--thresholds');
const thresholdsPath = thresholdsFlag > -1 ? args[thresholdsFlag + 1] : join(HERE, '..', 'rulesets', 'thresholds.json');
if (thresholdsFlag > -1 && (!thresholdsPath || thresholdsPath.startsWith('--'))) {
  console.error('--thresholds needs a path to a thresholds file');
  process.exit(2);
}

// The budgets are the whole point of the exit code, so they are loaded loudly: a missing
// performance block is a hard failure, never a silent "every budget passes".
const rulesets = JSON.parse(readFileSync(thresholdsPath, 'utf8'));
if (!rulesets.performance || typeof rulesets.performance !== 'object') {
  console.error(`no "performance" block in ${thresholdsPath} — without budgets nothing here can pass or fail honestly`);
  process.exit(2);
}
const T = rulesets.performance;

let server = null;
let url = target;

if (!/^https?:\/\//.test(target)) {
  const file = resolve(target);
  if (!existsSync(file)) {
    console.error(`no such file: ${target}`);
    process.exit(2);
  }
  const root = statSync(file).isDirectory() ? file : dirname(file);
  server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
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
  const base = `http://127.0.0.1:${server.address().port}`;
  url = statSync(file).isDirectory() ? `${base}/` : `${base}/${file.slice(root.length).replace(/^\//, '')}`;
}

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const page = await browser.newPage();
await page.setCacheEnabled(false);
await page.setViewport({ width, height: 900 });

// Byte counts come from CDP: header content-length is absent on streamed responses, which
// made every local page report zero transfer.
const bytes = { total: 0, js: 0, css: 0, img: 0, font: 0 };
const client = await page.createCDPSession();
await client.send('Network.enable');
const mimeByRequest = new Map();
client.on('Network.responseReceived', ({ requestId, response }) => {
  mimeByRequest.set(requestId, (response.mimeType || '').toLowerCase());
});
client.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
  const type = mimeByRequest.get(requestId) || '';
  const size = Number(encodedDataLength) || 0;
  bytes.total += size;
  if (/javascript/.test(type)) bytes.js += size;
  else if (/css/.test(type)) bytes.css += size;
  else if (/^image\//.test(type)) bytes.img += size;
  else if (/font/.test(type)) bytes.font += size;
});

// Install observers before the page runs, so LCP, CLS, and INP are captured from the first frame.
await page.evaluateOnNewDocument(() => {
  window.__perf = { lcp: 0, cls: 0, shifts: [], inp: 0 };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__perf.lcp = Math.max(window.__perf.lcp, entry.startTime);
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        window.__perf.cls += entry.value;
        window.__perf.shifts.push(entry.value);
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });
  // Event Timing API: capture pointer/duration for INP. duration covers input delay + processing.
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'event' && entry.duration > window.__perf.inp) {
        window.__perf.inp = Math.round(entry.duration);
      }
    }
  }).observe({ type: 'event', buffered: true });
});

await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }).catch(() => page.goto(url, { waitUntil: 'load' }));
await new Promise((r) => setTimeout(r, 1200));

// INP: discover interactive elements after load, click each, capture pointer events via the
// Event Timing API observer installed above. The worst-case duration is reported as INP.
// Anchors are excluded — clicking them navigates and destroys the page context.
const inpIndices = await page.evaluate(() => {
  const els = Array.from(document.querySelectorAll(
    'button, input, select, textarea, [role="button"], [onclick], [tabindex]'
  )).filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.hidden && el.offsetParent !== null;
  });
  return els.map((_, i) => i);
});
for (const i of inpIndices.slice(0, 12)) {
  await page.evaluate((idx) => {
    const els = document.querySelectorAll(
      'button, input, select, textarea, [role="button"], [onclick], [tabindex]'
    );
    const el = els[idx];
    if (el) {
      try { el.click(); } catch {}
    }
  }, i);
  await new Promise((r) => setTimeout(r, 150));
}

const metrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const paints = performance.getEntriesByType('paint');
  const fcp = paints.find((p) => p.name === 'first-contentful-paint')?.startTime ?? null;
  return {
    ttfb: nav.responseStart ? Math.round(nav.responseStart) : null,
    domContentLoaded: nav.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd) : null,
    load: nav.loadEventEnd ? Math.round(nav.loadEventEnd) : null,
    fcp: fcp !== null ? Math.round(fcp) : null,
    lcp: window.__perf ? Math.round(window.__perf.lcp) : null,
    cls: window.__perf ? Math.round(window.__perf.cls * 1000) / 1000 : null,
    inp: window.__perf ? window.__perf.inp : null,
    elements: document.querySelectorAll('*').length,
  };
});

await browser.close();
if (server) server.close();

const kb = (n) => Math.round(n / 1024);
const findings = [];
const check = (ok, label, detail) => findings.push({ ok: Boolean(ok), label, detail });

if (T.lcpMs && metrics.lcp && metrics.lcp > T.lcpMs) {
  check(false, 'LCP', `${metrics.lcp}ms — budget ${T.lcpMs}ms (real visits, 75th percentile)`);
}
if (T.cls !== undefined && metrics.cls !== null && metrics.cls > T.cls) {
  check(false, 'CLS', `${metrics.cls} — budget ${T.cls}`);
}
if (T.ttfbMs && metrics.ttfb && metrics.ttfb > T.ttfbMs) {
  check(false, 'TTFB', `${metrics.ttfb}ms — budget ${T.ttfbMs}ms`);
}
if (T.transferKb && kb(bytes.total) > T.transferKb) {
  check(false, 'transfer', `${kb(bytes.total)}KB — budget ${T.transferKb}KB`);
}
if (T.jsKb && kb(bytes.js) > T.jsKb) {
  check(false, 'JavaScript', `${kb(bytes.js)}KB — budget ${T.jsKb}KB`);
}
if (T.inpMs && metrics.inp !== null && metrics.inp > T.inpMs) {
  check(false, 'INP', `${metrics.inp}ms — budget ${T.inpMs}ms`);
}

const report = { url, width, metrics, bytes, budgets: T, findings };

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`PERF  ${url}  (${width}px, cold cache)\n`);
  console.log(`  TTFB        ${metrics.ttfb ?? '—'}ms`);
  console.log(`  FCP         ${metrics.fcp ?? '—'}ms`);
  console.log(`  LCP         ${metrics.lcp ?? '—'}ms${T.lcpMs ? `  (budget ${T.lcpMs})` : ''}`);
  console.log(`  CLS         ${metrics.cls ?? '—'}${T.cls !== undefined ? `  (budget ${T.cls})` : ''}`);
  console.log(`  load        ${metrics.load ?? '—'}ms`);
  console.log(`  INP         ${metrics.inp ?? '—'}ms${T.inpMs ? `  (budget ${T.inpMs})` : ''}`);
  console.log(`  transfer    ${kb(bytes.total)}KB total · ${kb(bytes.js)}KB JS · ${kb(bytes.css)}KB CSS · ${kb(bytes.img)}KB images`);
  console.log(`  DOM         ${metrics.elements} elements`);
  console.log();
  const failed = findings.filter((f) => !f.ok);
  if (!failed.length) console.log('No performance budget exceeded.');
  else {
    for (const f of failed) console.log(`FAIL  ${f.label} — ${f.detail}`);
    console.log(`\n${failed.length} budget(s) exceeded.`);
  }
}

process.exit(findings.some((f) => !f.ok) ? 1 : 0);
