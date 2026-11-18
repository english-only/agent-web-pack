#!/usr/bin/env node
// Compare two versions of a page: side by side, and with a number.
//
//   node scripts/compare.mjs <before.html|url> <after.html|url> [--width 1440] [--out compare.png]
//                             [--route redesign|repair]
//
// The number is a crude but honest measure of visible change: both pages are rendered at the
// same width, scaled to the same height, and split into a grid of cells. A cell counts as
// changed when its average colour moves more than the threshold below. That is not a design
// judgement — it answers one narrow question: would a person see a difference at a glance.
//
// The route decides what the number means. On a redesign, a small number is failure. On a
// repair, the same small number is success — the person asked for the bug fixed, not a new
// page — so pass `--route repair` and the verdict line reads the score the other way round.
// Without `--route` the redesign reading is the default.

import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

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
const positional = [];
let width = 1440;
let out = 'compare.png';
let route = 'redesign';

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--width') width = Number(args[++i]) || width;
  else if (arg === '--out') out = args[++i] || out;
  else if (arg === '--route') route = args[++i] || route;
  else if (arg.startsWith('--')) {
    console.error(`unknown flag: ${arg}`);
    process.exit(2);
  } else positional.push(arg);
}

if (positional.length !== 2) {
  console.error('usage: node scripts/compare.mjs <before> <after> [--width 1440] [--out file.png] [--route redesign|repair]');
  process.exit(2);
}
if (!['redesign', 'repair'].includes(route)) {
  console.error(`unknown route: ${route} (redesign or repair)`);
  process.exit(2);
}

const servers = [];
async function urlFor(target) {
  if (/^https?:\/\//.test(target)) return target;
  const file = resolve(target);
  if (!existsSync(file)) {
    console.error(`no such file: ${target}`);
    process.exit(2);
  }
  const root = statSync(file).isDirectory() ? file : dirname(file);
  const server = createServer((req, res) => {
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
  servers.push(server);
  const base = `http://127.0.0.1:${server.address().port}`;
  return statSync(file).isDirectory() ? `${base}/` : `${base}/${file.slice(root.length).replace(/^\//, '')}`;
}

const [beforeUrl, afterUrl] = await Promise.all([urlFor(positional[0]), urlFor(positional[1])]);

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });

async function shot(url) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }).catch(() => page.goto(url, { waitUntil: 'domcontentloaded' }));
  await new Promise((r) => setTimeout(r, 400));
  // The fold, not the whole page: "at a glance" is what the question is about.
  const data = await page.screenshot({ fullPage: false, type: 'png' });
  await page.close();
  return Buffer.from(data).toString('base64');
}

const [a, b] = [await shot(beforeUrl), await shot(afterUrl)];

// Render both side by side, scaled to a common height, and diff them on a grid.
const page = await browser.newPage();
await page.setViewport({ width: width * 2 + 24, height: 1000, deviceScaleFactor: 1 });

const result = await page.evaluate(
  async (aB64, bB64, cells) => {
    const load = (src) =>
      new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = `data:image/png;base64,${src}`;
      });
    const [ia, ib] = await Promise.all([load(aB64), load(bB64)]);

    document.body.style.cssText = 'margin:0;background:#111;font:13px system-ui;color:#eee';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;gap:24px;padding:12px;align-items:flex-start';

    for (const [img, label] of [
      [ia, 'before'],
      [ib, 'after'],
    ]) {
      const fig = document.createElement('figure');
      fig.style.cssText = 'margin:0;flex:1';
      const caption = document.createElement('figcaption');
      caption.textContent = label;
      caption.style.cssText = 'padding:6px 0;opacity:.7';
      const el = document.createElement('img');
      el.src = img.src;
      el.style.cssText = `width:100%;display:block;border:1px solid #333`;
      fig.append(caption, el);
      wrap.append(fig);
    }
    document.body.append(wrap);

    // Diff on a fixed grid, using one scratch canvas per side.
    const N = cells;
    const grab = (img) => {
      const c = document.createElement('canvas');
      c.width = N;
      c.height = N;
      c.getContext('2d').drawImage(img, 0, 0, N, N);
      return c.getContext('2d').getImageData(0, 0, N, N).data;
    };
    const da = grab(ia);
    const db = grab(ib);
    let changed = 0;
    let total = 0;
    for (let i = 0; i < da.length; i += 4) {
      const d = (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 3;
      if (d > 18) changed++;
      total++;
    }
    return { cells: total, changed, percent: Math.round((changed / total) * 100) };
  },
  a,
  b,
  40,
);

writeFileSync(out, await page.screenshot({ fullPage: true, type: 'png' }));
await browser.close();
servers.forEach((s) => s.close());

console.log(`visibility  ${result.percent}% of ${result.cells} cells changed`);
if (route === 'repair') {
  if (result.percent >= 60) console.log('            — this is a restyle, not the repair asked for');
  else if (result.percent >= 35) console.log('            — far more changed than a repair should');
  else if (result.percent >= 10) console.log('            — borderline: check nothing beyond the defect changed');
  else console.log('            — surgical: the look is preserved, which is what a repair should do');
} else {
  if (result.percent < 10) console.log('            — invisible: nobody would notice');
  else if (result.percent < 35) console.log('            — a tidy-up, not a redesign');
  else if (result.percent < 60) console.log('            — clearly restyled');
  else console.log('            — a different page');
}
console.log(`side by side ${out}`);
console.log('The number is a proxy. The image is the evidence: look at it before deciding.');
process.exit(0);
