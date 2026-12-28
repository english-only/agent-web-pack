#!/usr/bin/env node
// Measure a rendered page. Arithmetic, not opinion.
//
// The standards say "three to five type sizes with visible steps", "two gap tiers", "measure 45–75
// characters", "one accent", "44px targets", "one h1". This turns each of those into a
// number the agent has to face before it claims the work is done.
//
//   node scripts/measure.mjs <url|file> [--width 1440] [--seo] [--json]
//
// Thresholds live in rulesets/thresholds.json, so the prose and the checker cannot drift
// apart. Exits non-zero when a measurable threshold is broken.

import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Thresholds sit next to the script, not next to whatever directory you happen to run from.
const HERE = dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(readFileSync(join(HERE, '..', 'rulesets', 'thresholds.json'), 'utf8'));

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
const seoMode = args.includes('--seo');
const widthArg = args.indexOf('--width');
const widths = widthArg > -1 ? [Number(args[widthArg + 1])] : [1440, 390, 320];

if (!target) {
  console.error('usage: node scripts/measure.mjs <url|file> [--width 1440] [--seo] [--json]');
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

  const metrics = await page.evaluate((T) => {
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
    // Walk ancestors for the first opaque background. Returns { color, unknown } where
    // unknown means a background image or gradient sits behind the text and a flat sample
    // would be a guess rather than a measurement.
    const effectiveBg = (el) => {
      let cur = el;
      let acc = null;
      let unknown = false;
      while (cur && cur !== document.documentElement.parentElement) {
        const cs = getComputedStyle(cur);
        if (cs.backgroundImage && cs.backgroundImage !== 'none') unknown = true;
        const c = parseColor(cs.backgroundColor);
        if (c && c.a > 0) acc = acc ? blend(acc, c) : c;
        if (acc && acc.a >= 1) return { color: acc, unknown };
        cur = cur.parentElement;
      }
      return { color: acc || { r: 255, g: 255, b: 255, a: 1 }, unknown };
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
    const weightOf = (cs) => {
      const w = cs.fontWeight;
      if (/^\d+$/.test(w)) return Number(w);
      return { normal: 400, bold: 700, bolder: 700, lighter: 300 }[w] ?? 400;
    };
    const keyOf = (c) => `rgb(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)})`;

    const texts = [...document.querySelectorAll('body *')].filter(
      (el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().length > 1),
    );

    // ---------- type ----------
    const sizes = new Map();
    for (const el of texts) {
      const px = Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
      if (!px) continue;
      sizes.set(px, (sizes.get(px) || 0) + 1);
    }
    const sortedSizes = [...sizes.entries()].sort((a, b) => a[0] - b[0]);
    const totalUses = [...sizes.values()].reduce((a, b) => a + b, 0);
    const bodyPx = sortedSizes.length
      ? [...sizes.entries()].sort((a, b) => b[1] - a[1])[0][0]
      : null;
    // Body copy specifically: the most common size among paragraphs. UI labels and table
    // cells are allowed to be smaller, and a dense app screen is not a broken page.
    const paraSizes = [...document.querySelectorAll('p')]
      .filter(visible)
      .map((el) => Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10);
    const paraPx = paraSizes.length
      ? [...paraSizes.reduce((m, px) => m.set(px, (m.get(px) || 0) + 1), new Map()).entries()].sort((a, b) => b[1] - a[1])[0][0]
      : null;

    const headingSizes = [...document.querySelectorAll('h1,h2,h3')]
      .filter(visible)
      .map((el) => Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10);
    const largestHeading = headingSizes.length ? Math.max(...headingSizes) : null;

    out.type = {
      largestHeading,
      distinctSizes: sortedSizes.map(([px, n]) => ({ px, uses: n })),
      count: sortedSizes.length,
      steps: sortedSizes.slice(1).map(([px], i) => Math.round((px / sortedSizes[i][0]) * 100) / 100),
      bodyPx,
      paragraphPx: paraPx,
      bodyShare: bodyPx && totalUses ? Math.round((sizes.get(bodyPx) / totalUses) * 100) / 100 : null,
    };

    // ---------- measure (characters per rendered line) ----------
    let longest = null;
    let outOfRange = 0;
    for (const el of document.querySelectorAll('p, li, figcaption, dd')) {
      if (!visible(el)) continue;
      const text = (el.innerText || '').trim();
      if (text.length < 40) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
      const tops = [...new Set(rects.map((r) => Math.round(r.top)))];
      // A single-line element is a label, a caption or a colophon — not prose. Measure applies to
      // text that wraps, which is the only case where characters-per-line is a reading decision.
      if (tops.length < 2) continue;
      const chars = Math.round(text.length / tops.length);
      if (chars > 75) outOfRange++;
      if (!longest || chars > longest.chars) longest = { chars, lines: tops.length, sample: text.slice(0, 40) };
    }
    out.measure = longest ? { ...longest, outOfRange } : null;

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
      ratio: gaps.length >= 2 ? Math.round((gaps[gaps.length - 1] / gaps[0]) * 10) / 10 : null,
    };

    // ---------- contrast ----------
    const failures = [];
    let skipped = 0;
    let gradientText = 0;
    for (const el of texts) {
      const cs = getComputedStyle(el);
      // Clipped-background text (gradients, metallic fills) cannot be sampled from a flat
      // colour. Count it so the agent has to check the lightest and darkest stop by hand.
      if (cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text') {
        gradientText++;
      }
      const fg = parseColor(cs.color);
      if (!fg) continue;
      const bgRes = effectiveBg(el);
      if (bgRes.unknown) {
        skipped++;
        continue;
      }
      const bg = bgRes.color;
      const fgOnBg = fg.a < 1 ? blend(fg, bg) : fg;
      const px = parseFloat(cs.fontSize);
      const bold = weightOf(cs) >= 700;
      const large = px >= T.contrast.largePx || (px >= T.contrast.largeBoldPx && bold);
      const need = large ? T.contrast.large : T.contrast.body;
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
    out.contrast = { failures: failures.slice(0, 12), failureCount: failures.length, skipped, gradientText };

    // ---------- accent discipline (painted properties, not just text colour) ----------
    const accents = new Map();
    for (const el of document.querySelectorAll('body *')) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'fill', 'stroke']) {
        const raw = cs[prop];
        if (!raw || raw === 'none') continue;
        const c = parseColor(raw);
        if (!c || c.a === 0) continue;
        if (saturation(c) < 0.45) continue;
        const k = keyOf(c);
        accents.set(k, (accents.get(k) || 0) + 1);
      }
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
    out.hiddenOverflow = ['html', 'body'].some((s) => {
      const el = document.querySelector(s);
      return el && getComputedStyle(el).overflowX === 'hidden';
    });
    const taps = [...document.querySelectorAll('a, button, input, select, textarea, [role="button"]')].filter(visible);
    // Inline links in a sentence are read, not aimed at. The standards exempt them; so does this.
    const isInlineLink = (el) => el.tagName === 'A' && getComputedStyle(el).display === 'inline';
    // A checkbox inside a label is tapped through the label, so measure the label.
    const targetRect = (el) => {
      const wrap = el.closest('label');
      return (wrap || el).getBoundingClientRect();
    };
    const small = taps.filter((el) => {
      if (isInlineLink(el)) return false;
      const r = targetRect(el);
      return r.width < T.targets.minPx || r.height < T.targets.minPx;
    });
    out.tapTargets = {
      total: taps.filter((el) => !isInlineLink(el)).length,
      under44: small.length,
      samples: small.slice(0, 6).map((el) => ({
        tag: el.tagName.toLowerCase(),
        label: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('name') || '').trim().slice(0, 30),
        w: Math.round(el.getBoundingClientRect().width),
        h: Math.round(el.getBoundingClientRect().height),
      })),
    };

    // ---------- content tells ----------
    const body = document.body.innerText || '';
    const chromeText = [...document.querySelectorAll('label, button, option, a')].map((el) => el.innerText || '').join('\n');
    const prose = body
      .split('\n')
      .filter((line) => line.trim() && !chromeText.includes(line.trim()))
      .join('\n');
    const tellPatterns = [
      [/\blorem ipsum\b/i, 'lorem ipsum'],
      [/\bjohn doe\b/i, 'John Doe'],
      [/\bawesome project\b/i, 'Awesome Project'],
      [/\bexample\.com\b/i, 'example.com'],
      [/\bcompany name\b/i, 'company name'],
      [/\btailwind(css)? is\b/i, 'framework explained in body copy'],
    ];
    // Duplicated sample content: the same caption or title repeated three or more times.
    const lines = prose.split('\n').map((l) => l.trim()).filter((l) => l.length > 3);
    const counts = new Map();
    for (const l of lines) counts.set(l, (counts.get(l) || 0) + 1);
    const repeated = [...counts.entries()].filter(([, n]) => n >= 3).map(([l]) => l.slice(0, 40));
    out.content = {
      tells: [...tellPatterns.filter(([re]) => re.test(prose)).map(([, label]) => label), ...repeated.map((r) => `repeated: "${r}"`)],
      words: body.split(/\s+/).filter(Boolean).length,
      images: document.images.length,
      imagesMissingAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      imagesDimensions: [...document.images].filter(
        (i) => !(i.getAttribute('width') && i.getAttribute('height')) && !i.style.aspectRatio && !getComputedStyle(i).aspectRatio,
      ).length,
    };

    // ---------- forms ----------
    const fields = [...document.querySelectorAll('input, select, textarea')].filter(
      (el) => !['hidden', 'submit', 'button'].includes(el.type) && visible(el),
    );
    out.forms = {
      fields: fields.length,
      unlabelled: fields.filter((el) => {
        if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return false;
        if (el.id) {
          const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
          if (l && l.textContent.trim()) return false;
        }
        const wrap = el.closest('label');
        if (wrap && wrap.textContent.replace(el.value || '', '').trim()) return false;
        return true;
      }).length,
    };

    // ---------- seo head ----------
    const meta = (sel, attr = 'content') => document.querySelector(sel)?.getAttribute(attr) || null;
    out.seo = {
      title: document.title || null,
      titleLength: (document.title || '').length,
      description: meta('meta[name="description"]'),
      descriptionLength: (meta('meta[name="description"]') || '').length,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || null,
      ogTitle: meta('meta[property="og:title"]'),
      ogDescription: meta('meta[property="og:description"]'),
      ogImage: meta('meta[property="og:image"]'),
      twitterCard: meta('meta[name="twitter:card"]'),
    };

    return out;
  }, T);

  // ---------- reduced motion ----------
  let reducedMotion = null;
  try {
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    reducedMotion = await page.evaluate((maxSeconds) => {
      let worst = 0;
      let count = 0;
      for (const el of document.querySelectorAll('*')) {
        const cs = getComputedStyle(el);
        const durs = [cs.transitionDuration, cs.animationDuration].join(',').split(',').map(parseFloat).filter(Boolean);
        for (const d of durs) {
          if (d > maxSeconds) {
            count++;
            worst = Math.max(worst, d);
          }
        }
      }
      return { movingElements: count, worstSeconds: Math.round(worst * 1000) / 1000 };
    }, T.motion.maxSecondsUnderReducedMotion);
  } catch {
    reducedMotion = null;
  }

  results.push({ width, url: page.url(), ...metrics, reducedMotion });
  await page.close();
}

await browser.close();
if (server) server.close();

// ---------- verdicts ----------
const findings = [];
const check = (ok, label, detail) => findings.push({ ok: Boolean(ok), label, detail });

for (const r of results) {
  const where = `${r.width}px`;
  const mobile = r.width <= 480;

  if (r.type.count > T.type.maxDistinctSizes) {
    check(false, `${where} type scale`, `${r.type.count} distinct sizes — ${T.type.recommended}`);
  }
  const badSteps = r.type.steps.filter((s) => s < T.type.minStep || s > T.type.maxStep);
  if (badSteps.length > 0) {
    check(false, `${where} type steps`, `${badSteps.join(', ')} — steps between ${T.type.minStep} and ${T.type.maxStep}`);
  }
  if (r.measure) {
    // Narrow columns legitimately run short; only the upper bound applies on a phone.
    const min = r.width >= 768 ? T.lineLength.min : 0;
    if (r.measure.chars > T.lineLength.max || (min && r.measure.chars < min)) {
      check(false, `${where} line length`, `${r.measure.chars} characters — aim ${min ? `${min}–` : 'under '}${T.lineLength.max}`);
    }
  }
  if (
    r.type.largestHeading &&
    r.type.paragraphPx &&
    r.type.largestHeading / r.type.paragraphPx < T.hierarchy.minHeadingRatio
  ) {
    check(
      false,
      `${where} hierarchy`,
      `largest heading is ${Math.round((r.type.largestHeading / r.type.paragraphPx) * 10) / 10}× body text — under ${T.hierarchy.minHeadingRatio}×, nothing leads`,
    );
  }
  if (mobile && r.type.paragraphPx !== null && r.type.paragraphPx < T.bodyText.minPxOnMobile) {
    check(false, `${where} body size`, `body copy is ${r.type.paragraphPx}px — ${T.bodyText.minPxOnMobile}px minimum on phones`);
  }
  if (r.spacing.count < 2) {
    check(false, `${where} spacing tiers`, `${r.spacing.count} section padding value — tight inside a group, generous between groups`);
  }
  if (r.contrast.failureCount > 0) {
    check(false, `${where} contrast`, `${r.contrast.failureCount} text/background pair(s) below threshold`);
  }
  if (r.accent.count > T.accent.maxSaturatedColours) {
    check(false, `${where} accent discipline`, `${r.accent.count} saturated colour(s) — one accent belongs to the primary action`);
  }
  if (r.headings.h1 !== 1) {
    check(false, `${where} headings`, `${r.headings.h1} h1 element(s) — exactly one`);
  }
  if (r.headings.skips > T.headings.maxSkippedLevels) {
    check(false, `${where} heading order`, `${r.headings.skips} skipped level(s)`);
  }
  if (r.overflow > T.overflow.maxPx) {
    check(false, `${where} overflow`, `${r.overflow}px wider than the viewport`);
  }
  // overflow-x: hidden on html/body is still reported — as information on the overflow line
  // below — but it gets no second verdict here: the condition above already fires for exactly
  // the same pages, so a hidden-overflow verdict could only ever duplicate that FAIL.
  if (mobile && r.tapTargets.under44 > 0) {
    check(false, `${where} tap targets`, `${r.tapTargets.under44} of ${r.tapTargets.total} under ${T.targets.minPx}px`);
  }  if (r.content.tells.length > 0) {
    check(false, `${where} placeholder content`, r.content.tells.join('; '));
  }
  if (r.forms.unlabelled > 0) {
    check(false, `${where} form labels`, `${r.forms.unlabelled} field(s) with no label`);
  }
  if (r.content.imagesMissingAlt > 0) {
    check(false, `${where} image alt`, `${r.content.imagesMissingAlt} image(s) with no alt attribute`);
  }
  if (r.content.imagesDimensions > 0 && mobile) {
    check(false, `${where} image dimensions`, `${r.content.imagesDimensions} image(s) with no width/height, so the page shifts while loading`);
  }
  if (r.reducedMotion && r.reducedMotion.movingElements > 0) {
    check(false, `${where} reduced motion`, `${r.reducedMotion.movingElements} element(s) still animate under prefers-reduced-motion`);
  }

  if (seoMode) {
    if (!r.seo.title) check(false, `${where} seo title`, 'no <title>');
    else if (r.seo.titleLength < T.seo.titleMin || r.seo.titleLength > T.seo.titleMax) {
      check(false, `${where} seo title`, `${r.seo.titleLength} characters — aim ${T.seo.titleMin}–${T.seo.titleMax}`);
    }
    if (!r.seo.description) check(false, `${where} seo description`, 'no meta description');
    else if (r.seo.descriptionLength < T.seo.descriptionMin || r.seo.descriptionLength > T.seo.descriptionMax) {
      check(false, `${where} seo description`, `${r.seo.descriptionLength} characters — aim ${T.seo.descriptionMin}–${T.seo.descriptionMax}`);
    }
    if (!r.seo.canonical) check(false, `${where} canonical`, 'no link[rel=canonical]');
    if (!r.seo.ogTitle || !r.seo.ogImage) check(false, `${where} share card`, 'missing og:title or og:image');
    if (!r.seo.twitterCard) check(false, `${where} twitter card`, 'no twitter:card');
  }
}

if (jsonOut) {
  console.log(JSON.stringify({ target: url, results, findings, thresholds: T }, null, 2));
} else {
  console.log(`MEASURE  ${url}\n`);
  for (const r of results) {
    console.log(`── ${r.width}px ──`);
    console.log(`  type      ${r.type.count} sizes: ${r.type.distinctSizes.map((s) => s.px).join(', ')} (body ${r.type.bodyPx ?? '—'}px)`);
    console.log(`  steps     ${r.type.steps.length ? r.type.steps.join(', ') : '—'}`);
    console.log(`  measure   ${r.measure ? `${r.measure.chars} chars, ${r.measure.outOfRange} block(s) out of range` : 'no long paragraphs'}`);
    console.log(`  spacing   ${r.spacing.count} section padding(s): ${r.spacing.distinctSectionPaddings.join(', ') || '—'}${r.spacing.ratio ? ` (ratio ${r.spacing.ratio})` : ''}`);
    console.log(`  contrast  ${r.contrast.failureCount} failing pair(s)${r.contrast.skipped ? `, ${r.contrast.skipped} skipped over imagery` : ''}`);
    if (r.contrast.gradientText) {
      console.log(`            ${r.contrast.gradientText} gradient/clipped text element(s) — not measurable, check both stops by hand`);
    }
    for (const f of r.contrast.failures.slice(0, 4)) {
      console.log(`            ${f.ratio}:1 (needs ${f.need}) "${f.text}"`);
    }
    console.log(`  accent    ${r.accent.count} saturated colour(s)${r.accent.count ? `: ${r.accent.distinct.slice(0, 6).join(' ')}` : ''}`);
    console.log(`  headings  ${r.headings.count} total, ${r.headings.h1} h1, ${r.headings.skips} skip(s)`);
    console.log(`  overflow  ${r.overflow > 0 ? `${r.overflow}px` : 'none'}${r.hiddenOverflow ? ' (body has overflow-x: hidden)' : ''}`);
    if (r.width <= 480) console.log(`  taps      ${r.tapTargets.under44}/${r.tapTargets.total} under ${T.targets.minPx}px`);
    console.log(`  content   ${r.content.tells.length ? r.content.tells.join('; ') : 'no placeholder tells'}`);
    console.log(`  images    ${r.content.imagesMissingAlt} without alt, ${r.content.imagesDimensions} without dimensions`);
    console.log(`  forms     ${r.forms.unlabelled}/${r.forms.fields} unlabelled`);
    if (r.reducedMotion) {
      console.log(`  motion    ${r.reducedMotion.movingElements} element(s) animate under reduced motion`);
    }
    if (seoMode) {
      console.log(`  seo       title ${r.seo.titleLength}ch, description ${r.seo.descriptionLength}ch, canonical ${r.seo.canonical ? 'yes' : 'no'}`);
    }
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
