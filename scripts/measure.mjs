#!/usr/bin/env node
// Measure a rendered page. Arithmetic, not opinion.
//
// The standards say "three or four type sizes", "two gap tiers", "measure 45–75
// characters", "one accent". This turns each of those into a number the agent has to face
// before it claims the work is done.
//
//   node scripts/measure.mjs <url|file.html> [--width 1440] [--json]
//
// Exits non-zero when a measurable threshold is broken, so it can sit in the gate.

import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
const jsonOut = args.includes('--json');
const widthArg = args.indexOf('--width');
const widths = widthArg > -1 ? [Number(args[widthArg + 1])] : [1440, 390];

if (!target) {
  console.error('usage: node scripts/measure.mjs <url|file.html> [--width 1440] [--json]');
  process.exit(2);
}

let server = null;
let url = target;

if (!/^https?:\/\//.test(target)) {
  const file = resolve(target);
  if (!existsSync(file)) {
    console.error(`no such file: ${target}`);
    process.exit(2);
  }
  const root = statSync(file).isDirectory() ? file : join(file, '..');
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

const browser = await puppeteer.launch({
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  headless: 'new',
});

const results = [];

for (const width of widths) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }).catch(async () => {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  });
  await new Promise((r) => setTimeout(r, 300));

  const metrics = await page.evaluate(() => {
    const out = {};

    // ---------- helpers ----------
    const parseColor = (s) => {
      const m = s.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] };
    };
    const comp = (c) => {
      const f = (x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    };
    const ratio = (a, b) => {
      const [x, y] = [comp(a), comp(b)].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    };
    const blend = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const effectiveBg = (el) => {
      let cur = el;
      let acc = null;
      while (cur && cur !== document.documentElement.parentElement) {
        const c = parseColor(getComputedStyle(cur).backgroundColor);
        if (c && c.a > 0) acc = acc ? blend(acc, c) : c;
        if (acc && acc.a >= 1) return acc;
        cur = cur.parentElement;
      }
      return acc || { r: 255, g: 255, b: 255, a: 1 };
    };
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05;
    };
    const saturation = (c) => {
      const max = Math.max(c.r, c.g, c.b);
      const min = Math.min(c.r, c.g, c.b);
      return max === 0 ? 0 : (max - min) / max;
    };

    // ---------- type ----------
    const texts = [...document.querySelectorAll('body *')].filter(
      (el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().length > 1),
    );
    const sizes = new Map();
    for (const el of texts) {
      const px = Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
      if (!px) continue;
      sizes.set(px, (sizes.get(px) || 0) + 1);
    }
    const sortedSizes = [...sizes.entries()].sort((a, b) => a[0] - b[0]);
    out.type = {
      distinctSizes: sortedSizes.map(([px, n]) => ({ px, uses: n })),
      count: sortedSizes.length,
      steps: sortedSizes.slice(1).map(([px], i) => Math.round((px / sortedSizes[i][0]) * 100) / 100),
    };

    // ---------- measure (line length) ----------
    // Count characters per rendered line, not element width divided by an average glyph.
    // A block is often wider than the text inside it, which overstated every paragraph.
    let longest = null;
    for (const el of document.querySelectorAll('p, li')) {
      if (!visible(el)) continue;
      const text = (el.innerText || '').trim();
      if (text.length < 40) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
      const tops = [...new Set(rects.map((r) => Math.round(r.top)))];
      const lines = Math.max(1, tops.length);
      const chars = Math.round(text.length / lines);
      if (!longest || chars > longest.chars) longest = { chars, lines, sample: text.slice(0, 40) };
    }
    out.measure = longest;

    // ---------- spacing tiers ----------
    const sections = [...document.querySelectorAll('main > *, body > section, body > header, body > footer, section')]
      .filter(visible)
      .map((el) => {
        const cs = getComputedStyle(el);
        return Math.round(parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom));
      })
      .filter((n) => n > 0);
    const gaps = [...new Set(sections)].sort((a, b) => a - b);
    out.spacing = {
      distinctSectionPaddings: gaps,
      count: gaps.length,
      twoTiers: gaps.length >= 2 && gaps.length <= 5,
    };

    // ---------- contrast ----------
    const failures = [];
    for (const el of texts) {
      const cs = getComputedStyle(el);
      const fg = parseColor(cs.color);
      if (!fg) continue;
      const bg = effectiveBg(el);
      const fgOnBg = fg.a < 1 ? blend(fg, bg) : fg;
      const px = parseFloat(cs.fontSize);
      const bold = Number(cs.fontWeight) >= 700;
      const large = px >= 24 || (px >= 18.66 && bold);
      const need = large ? 3 : 4.5;
      const r = ratio(fgOnBg, bg);
      if (r < need) {
        failures.push({
          text: (el.innerText || '').trim().slice(0, 48),
          ratio: Math.round(r * 100) / 100,
          need,
          px: Math.round(px),
        });
      }
    }
    out.contrast = { failures: failures.slice(0, 12), failureCount: failures.length };

    // ---------- accent discipline ----------
    const accents = new Map();
    for (const el of texts) {
      const c = parseColor(getComputedStyle(el).color);
      if (!c || saturation(c) < 0.45) continue;
      const key = `rgb(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)})`;
      accents.set(key, (accents.get(key) || 0) + 1);
    }
    out.accent = { distinct: [...accents.keys()], count: accents.size };

    // ---------- structure ----------
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')].filter(visible);
    const levels = headings.map((h) => Number(h.tagName.slice(1)) || Number(h.getAttribute('aria-level')) || 0);
    out.headings = {
      count: headings.length,
      h1: levels.filter((l) => l === 1).length,
      skips: levels.filter((l, i) => i > 0 && l - levels[i - 1] > 1).length,
      order: levels.slice(0, 20),
    };

    // ---------- mobile hazards ----------
    out.overflow = document.documentElement.scrollWidth - window.innerWidth;
    const taps = [...document.querySelectorAll('a, button, input, select, textarea, [role="button"]')].filter(visible);
    const small = taps.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width < 44 || r.height < 44;
    });
    out.tapTargets = {
      total: taps.length,
      under44: small.length,
      samples: small.slice(0, 6).map((el) => ({
        tag: el.tagName.toLowerCase(),
        label: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('name') || '').trim().slice(0, 30),
        w: Math.round(el.getBoundingClientRect().width),
        h: Math.round(el.getBoundingClientRect().height),
      })),
    };

    // ---------- content tells ----------
    // Sample content, not real content. Form labels and button text are excluded: "Your name"
    // is a perfectly good label, and flagging it teaches the agent to rename good labels.
    const body = document.body.innerText || '';
    const chromeText = [...document.querySelectorAll('label, button, option')]
      .map((el) => el.innerText || '')
      .join('\n');
    const prose = document.body.innerText
      .split('\n')
      .filter((line) => line.trim() && !chromeText.includes(line.trim()))
      .join('\n');
    const tellPatterns = [
      [/\blorem ipsum\b/i, 'lorem ipsum'],
      [/\bjohn doe\b/i, 'John Doe'],
      [/\bawesome project\b/i, 'Awesome Project'],
      [/\byour name\b/i, 'Your Name placeholder'],
      [/\bexample\.com\b/i, 'example.com'],
      [/\bcompany name\b/i, 'company name'],
      [/\btailwind(css)? is\b/i, 'framework explained in body copy'],
      [/\bplaceholder\b/i, 'the word placeholder'],
    ];
    out.content = {
      tells: tellPatterns.filter(([re]) => re.test(prose)).map(([, label]) => label),
      words: body.split(/\s+/).filter(Boolean).length,
      images: document.images.length,
      imagesMissingAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
    };

    // ---------- forms ----------
    const fields = [...document.querySelectorAll('input, select, textarea')].filter(
      (el) => !['hidden', 'submit', 'button'].includes(el.type) && visible(el),
    );
    out.forms = {
      fields: fields.length,
      unlabelled: fields.filter((el) => {
        if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return false;
        if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return false;
        if (el.closest('label')) return false;
        return true;
      }).length,
    };

    return out;
  });

  results.push({ width, url: page.url(), ...metrics });
  await page.close();
}

await browser.close();
if (server) server.close();

// ---------- verdicts ----------
const findings = [];
const check = (ok, label, detail) => findings.push({ ok: Boolean(ok), label, detail });

for (const r of results) {
  const where = `${r.width}px`;

  if (r.type.count > 6) {
    check(false, `${where} type scale`, `${r.type.count} distinct sizes — a page needs 3–4 with distinct jobs`);
  }
  if (r.measure && (r.measure.chars < 45 || r.measure.chars > 75)) {
    check(false, `${where} line length`, `${r.measure.chars} characters — aim 45–75`);
  }
  if (r.contrast.failureCount > 0) {
    check(false, `${where} contrast`, `${r.contrast.failureCount} text/background pair(s) below threshold`);
  }
  if (r.accent.count > 3) {
    check(false, `${where} accent discipline`, `${r.accent.count} distinct saturated colours — one accent belongs to the primary action`);
  }
  if (r.headings.h1 !== 1) {
    check(false, `${where} headings`, `${r.headings.h1} h1 element(s) — exactly one`);
  }
  if (r.headings.skips > 0) {
    check(false, `${where} heading order`, `${r.headings.skips} skipped level(s)`);
  }
  if (r.overflow > 2) {
    check(false, `${where} overflow`, `${r.overflow}px wider than the viewport`);
  }
  if (r.width <= 480 && r.tapTargets.under44 > 0) {
    check(false, `${where} tap targets`, `${r.tapTargets.under44} of ${r.tapTargets.total} under 44px`);
  }
  if (r.content.tells.length > 0) {
    check(false, `${where} placeholder content`, r.content.tells.join(', '));
  }
  if (r.forms.unlabelled > 0) {
    check(false, `${where} form labels`, `${r.forms.unlabelled} field(s) with no label`);
  }
  if (r.content.imagesMissingAlt > 0) {
    check(false, `${where} image alt`, `${r.content.imagesMissingAlt} image(s) without alt`);
  }
}

if (jsonOut) {
  console.log(JSON.stringify({ target: url, results, findings }, null, 2));
} else {
  console.log(`MEASURE  ${url}\n`);
  for (const r of results) {
    console.log(`── ${r.width}px ──`);
    console.log(
      `  type      ${r.type.count} sizes: ${r.type.distinctSizes.map((s) => s.px).join(', ')}`,
    );
    console.log(`  steps     ${r.type.steps.length ? r.type.steps.join(', ') : '—'}`);
    console.log(`  measure   ${r.measure ? `${r.measure.chars} chars` : 'no long paragraphs'}`);
    console.log(`  spacing   ${r.spacing.distinctSectionPaddings.length} section paddings: ${r.spacing.distinctSectionPaddings.join(', ') || '—'}`);
    console.log(`  contrast  ${r.contrast.failureCount} failing pair(s)`);
    for (const f of r.contrast.failures.slice(0, 4)) {
      console.log(`            ${f.ratio}:1 (needs ${f.need}) "${f.text}"`);
    }
    console.log(`  accent    ${r.accent.count} saturated colour(s)${r.accent.count ? `: ${r.accent.distinct.join(' ')}` : ''}`);
    console.log(`  headings  ${r.headings.count} total, ${r.headings.h1} h1, ${r.headings.skips} skip(s)`);
    console.log(`  overflow  ${r.overflow > 0 ? `${r.overflow}px` : 'none'}`);
    if (r.width <= 480) console.log(`  taps      ${r.tapTargets.under44}/${r.tapTargets.total} under 44px`);
    console.log(`  content   ${r.content.tells.length ? r.content.tells.join(', ') : 'no placeholder tells'}`);
    console.log(`  forms     ${r.forms.unlabelled}/${r.forms.fields} unlabelled`);
    console.log();
  }

  const failed = findings.filter((f) => !f.ok);
  if (failed.length === 0) {
    console.log('No measurable threshold broken.');
  } else {
    for (const f of failed) console.log(`FAIL  ${f.label} — ${f.detail}`);
    console.log(`\n${failed.length} measurable threshold(s) broken.`);
  }
}

process.exit(findings.some((f) => !f.ok) ? 1 : 0);
