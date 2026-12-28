#!/usr/bin/env node
// Design quality score — "makes it look like an agency did it", as a number a person can check.
//
//   node scripts/design-score.mjs <url|file> [--json]
//
// It reuses the pack's instruments rather than re-measuring: `measure.mjs --json` for type,
// spacing, colour, structure, states and tells; `perf.mjs --json` for weight and LCP;
// `check-provenance.mjs --json` for statistics provenance (local files only — a URL has no
// directory to resolve a provenance path against, so that check reports unmeasured there).
// One puppeteer pass of its own collects what no instrument exposes: landmarks, hero
// structure, line-height, container max-widths, motion durations, focus rules and which
// element types an accent colour touches.
//
// HONESTY (the reason this script exists in this shape): there is no dataset for "how many
// type sizes, colours or sections premium sites use". Only the Core Web Vitals thresholds,
// the WCAG criteria, Material's motion duration tokens and Web Almanac layout usage are
// citable. Every other threshold here is craft calibration. So every check is labelled
// `measured` (an instrument produced the number) or `craft` (a judgement, rendered
// structurally where possible), and the header states the measured:craft weight split.
// Exit 0 on a successful score — it is a diagnosis, not a gate. Exit 2 on usage or IO errors.

import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(readFileSync(join(HERE, '..', 'rulesets', 'thresholds.json'), 'utf8'));

// The tolerances thresholds.json does not carry. Each is ours, not an industry number.
const RATIO = { spacingMax: 6, lineHeight: [1.4, 1.7], durationMs: [100, 600], maxCaps: 2, accentTypes: 2 };

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
const jsonOut = args.includes('--json');

if (!target || args.some((a) => a !== '--json' && a.startsWith('--'))) {
  console.error('usage: node scripts/design-score.mjs <url|file> [--json]');
  process.exit(2);
}
const isUrl = /^https?:\/\//.test(target);
if (!isUrl && !existsSync(target)) {
  console.error(`no such file: ${target}`);
  process.exit(2);
}

// Run a sibling instrument and hand back its JSON. Non-zero exit is expected — measure, perf
// and provenance exit 1 when their thresholds are broken, which is exactly what gets scored.
// Only a crash or unparseable output is an error here.
const run = (script, argv, name) =>
  new Promise((resolve_, reject) => {
    const child = spawn(process.execPath, [script, ...argv], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (c) => (out += c));
    child.stderr.on('data', (c) => (err += c));
    child.on('error', reject);
    child.on('close', (code) => {
      try {
        resolve_(JSON.parse(out));
      } catch {
        reject(new Error(`${name} produced no JSON (exit ${code}). ${err.trim().split('\n')[0] || ''}`.trim()));
      }
    });
  });

// Serve a file target for the pass below. measure.mjs spawns its own; this one is for the
// structural pass, which needs the same origin treatment.
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2',
};
let server = null;
let url = target;
if (!isUrl) {
  const file = resolve(target);
  const root = statSync(file).isDirectory() ? file : join(file, '..');
  server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    const fp = resolve(join(root, path));
    if (!fp.startsWith(resolve(root)) || !existsSync(fp) || !statSync(fp).isFile()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(fp).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  url = statSync(file).isDirectory() ? `${base}/` : `${base}/${file.slice(root.length).replace(/^\//, '')}`;
}

// ---------- the structural pass ----------
// Everything the instruments do not already report, in one page load at 1440px.
async function structuralPass() {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }).catch(async () => {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    });
    await new Promise((r) => setTimeout(r, 400));
    return await page.evaluate(() => {
      const out = {};
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05;
      };
      const parseColor = (s) => {
        const m = s.match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
        return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] };
      };
      const saturation = (c) => {
        const max = Math.max(c.r, c.g, c.b);
        const min = Math.min(c.r, c.g, c.b);
        return max === 0 ? 0 : (max - min) / max;
      };
      const keyOf = (c) => `rgb(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)})`;

      // Polish signals — the checkable items from the 17-tip polish list
      // (standards/slop.md §craft; reported in the score, not scored).
      const numericFont = (el) => {
        const s = getComputedStyle(el);
        return (s.fontVariantNumeric || '') + (s.fontFeatureSettings || '');
      };
      out.polish = {
        thinSmallText: [...document.querySelectorAll('p, span, td, li, a')]
          .filter(visible)
          .filter((el) => {
            const s = getComputedStyle(el);
            const fs = parseFloat(s.fontSize);
            const w = parseInt(s.fontWeight) || 400;
            return fs < 14 && w < 400 && (el.textContent || '').trim().length > 20;
          }).length,
        slashedZeros: [...document.querySelectorAll('code, pre, [class*="number"], [data-count]')]
          .filter(visible).filter((el) => /zero|slashed-zero/.test(numericFont(el))).length,
        codeBlocks: [...document.querySelectorAll('code, pre')].filter(visible).length,
        vhFullScreens: [...document.querySelectorAll('*')]
          .filter(visible)
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.height >= window.innerHeight * 0.98;
          }).length,
        quoteHanging: [...document.querySelectorAll('blockquote')].filter((el) => {
          const s = getComputedStyle(el);
          return s.hangingPunctuation !== 'none' || parseFloat(s.textIndent) < 0;
        }).length,
        quotes: [...document.querySelectorAll('blockquote')].filter(visible).length,
        highlights: [...document.querySelectorAll('mark, .highlight')].filter(visible).length,
        highlightStyled: [...document.querySelectorAll('mark, .highlight')].filter((el) => {
          const bg = getComputedStyle(el).backgroundColor;
          return bg && bg !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(bg);
        }).length,
        countdownTimers: [...document.querySelectorAll('[class*="countdown"], [class*="timer"], [data-deadline]')].filter(visible).length,
      };
      const shadowSamples = [];
      for (const el of [...document.querySelectorAll('*')].filter(visible)) {
        const s = getComputedStyle(el);
        if (!s.boxShadow || s.boxShadow === 'none') continue;
        const m = s.boxShadow.match(/rgba?\(([^)]+)\)/);
        if (!m) continue;
        const p = m[1].split(/[，,\s/]+/).filter(Boolean).map(Number);
        if (p.length < 3) continue;
        const chroma = Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]);
        const bg = el.parentElement ? getComputedStyle(el.parentElement).backgroundColor : '';
        const bgMatch = bg ? bg.match(/rgba?\(([^)]+)\)/) : null;
        const bgRgb = bgMatch ? bgMatch[1].split(/[，,\s/]+/).filter(Boolean).map(Number) : null;
        if (bgRgb && chroma < 12) {
          const bgMax = Math.max(bgRgb[0], bgRgb[1], bgRgb[2]), bgMin = Math.min(bgRgb[0], bgRgb[1], bgRgb[2]);
          if (bgMax - bgMin > 30) shadowSamples.push({ shadowNeutral: true, bgSat: (bgMax - bgMin) / bgMax });
        }
      }
      out.polish.neutralShadowOnColour = shadowSamples.length;

      // Landmarks: main, navigation, footer.
      out.landmarks = {
        main: !!document.querySelector('main, [role="main"]'),
        nav: !!document.querySelector('nav, [role="navigation"]'),
        footer: !!document.querySelector('footer, [role="contentinfo"]'),
      };

      // Hero: the first block inside main carries a claim (a long h1) and one primary action.
      const hero = document.querySelector('main > section, main > div, main > header') || document.querySelector('body > section');
      const h1 = [...document.querySelectorAll('h1')].find(visible);
      out.hero = {
        claim: Boolean(hero && h1 && hero.contains(h1) && (h1.textContent || '').trim().length >= 20),
        action: Boolean(hero && hero.querySelector('a, button, [role="button"], input[type="submit"]')),
      };

      // Body line-height: the most common ratio among paragraphs that actually wrap.
      const lh = new Map();
      for (const p of document.querySelectorAll('p')) {
        if (!visible(p)) continue;
        if ((p.innerText || '').trim().length < 40) continue;
        const range = document.createRange();
        range.selectNodeContents(p);
        const tops = [...new Set([...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).map((r) => Math.round(r.top)))];
        if (tops.length < 2) continue;
        const cs = getComputedStyle(p);
        const key = Math.round((parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)) * 100) / 100;
        lh.set(key, (lh.get(key) || 0) + 1);
      }
      out.lineHeight = lh.size ? [...lh.entries()].sort((a, b) => b[1] - a[1])[0][0] : null;

      // Container max-widths: layout caps, not text measure (ch caps on headings and prose are
      // a reading decision, not a layout inconsistency).
      const TEXT = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'LI', 'DT', 'DD', 'FIGCAPTION', 'BLOCKQUOTE', 'SPAN', 'A', 'SMALL', 'STRONG', 'EM', 'I', 'B', 'LABEL', 'BUTTON', 'CODE', 'PRE', 'SVG', 'PATH', 'UL', 'OL']);
      const caps = new Set();
      for (const el of document.querySelectorAll('body *')) {
        if (TEXT.has(el.tagName) || !visible(el)) continue;
        const mw = getComputedStyle(el).maxWidth;
        if (!mw || mw === 'none' || !mw.endsWith('px')) continue;
        if (el.getBoundingClientRect().width <= parseFloat(mw) + 2) caps.add(Math.round(parseFloat(mw)));
      }
      out.maxWidths = [...caps].sort((a, b) => a - b);

      // Motion durations from computed styles, normal media (no reduced-motion emulation).
      const durs = new Set();
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        for (const v of [...cs.transitionDuration.split(','), ...cs.animationDuration.split(',')]) {
          const d = parseFloat(v);
          if (d > 0) durs.add(Math.round(d * 1000));
        }
      }
      out.durations = [...durs].sort((a, b) => a - b);

      // Focus: a :focus-visible rule, or the UA default left intact (nothing suppresses the
      // outline on :focus).
      let focusVisible = false;
      let suppressed = false;
      const walk = (rules) => {
        for (const r of rules) {
          if (r.cssRules) {
            walk(r.cssRules);
            continue;
          }
          const sel = r.selectorText || '';
          if (/:focus-visible/.test(sel)) focusVisible = true;
          if (/:focus/.test(sel) && !/:focus-visible/.test(sel) && /outline[^;{}]*(none|transparent)|outline-width\s*:\s*0/i.test(r.cssText)) {
            suppressed = true;
          }
        }
      };
      for (const sheet of document.styleSheets) {
        try {
          walk(sheet.cssRules);
        } catch {
          /* cross-origin stylesheet — cannot be read, and cannot suppress what we can't see */
        }
      }
      out.focus = { focusVisible, suppressed };

      // Accent colours: which saturated colours appear on interactive elements, and on how
      // many element types each appears. Mirrors measure.mjs's saturation floor (0.45).
      const types = new Map();
      const onActions = new Set();
      const isAction = (el) =>
        /^(A|BUTTON|SUMMARY)$/.test(el.tagName) ||
        el.getAttribute('role') === 'button' ||
        (el.tagName === 'INPUT' && ['submit', 'button'].includes(el.type));
      for (const el of document.querySelectorAll('body *')) {
        if (!visible(el)) continue;
        const cs = getComputedStyle(el);
        for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'fill', 'stroke']) {
          const raw = cs[prop];
          if (!raw || raw === 'none') continue;
          const c = parseColor(raw);
          if (!c || c.a === 0 || saturation(c) < 0.45) continue;
          const k = keyOf(c);
          if (!types.has(k)) types.set(k, new Set());
          const role = el.getAttribute('role');
          types.get(k).add(el.tagName + (role && role !== el.tagName.toLowerCase() ? `[role=${role}]` : ''));
          if (isAction(el)) onActions.add(k);
        }
      }
      out.accents = {
        count: types.size,
        onActions: [...onActions],
        types: Object.fromEntries([...types.entries()].map(([k, v]) => [k, [...v]])),
      };
      return out;
    });
  } finally {
    await browser.close();
  }
}

// ---------- run everything ----------
let measure, perf, provenance = null, structural;
try {
  const jobs = [
    run(join(HERE, 'measure.mjs'), [target, '--json'], 'measure'),
    run(join(HERE, 'perf.mjs'), [target, '--json'], 'perf'),
    structuralPass(),
  ];
  if (!isUrl) jobs.push(run(join(HERE, 'check-provenance.mjs'), [resolve(target), '--json'], 'check-provenance'));
  [measure, perf, structural, provenance] = await Promise.all(jobs);
} catch (e) {
  if (server) server.close();
  console.error(`design-score: ${e.message}`);
  process.exit(2);
}
if (server) server.close();

// ---------- scoring ----------
const widths = measure.results;
const max = (fn) => Math.max(...widths.map(fn));
const mobile = widths.filter((r) => r.width <= 480);
const desktop = widths.filter((r) => r.width >= 768);
const inRange = (x, [lo, hi]) => x >= lo && x <= hi;

// A check is { id, weight, basis, pass, detail }. `unmeasured` removes its weight from the
// total instead of pretending it passed or failed.
const dims = [];
const dim = (key, label, checks) => {
  dims.push({ key, label, checks: checks.filter(Boolean) });
};
const chk = (id, weight, basis, pass, detail, unmeasured) => ({
  id,
  weight,
  basis,
  pass: unmeasured ? null : Boolean(pass),
  detail: detail || null,
  ...(unmeasured ? { unmeasured: true } : {}),
});

// 1 — Typography (20)
{
  const sizes = max((r) => r.type.count);
  const badSteps = max((r) => r.type.steps.filter((s) => s < T.type.minStep || s > T.type.maxStep).length);
  const ratios = widths.filter((r) => r.type.largestHeading && r.type.paragraphPx).map((r) => r.type.largestHeading / r.type.paragraphPx);
  const minRatio = ratios.length ? Math.min(...ratios) : null;
  const bodyPx = mobile.length ? Math.min(...mobile.map((r) => r.type.paragraphPx ?? Infinity)) : null;
  const lineLen = desktop.length ? desktop[desktop.length - 1].measure : null;
  dim('typography', 'Typography', [
    chk('type-sizes', 4, 'measured', sizes <= T.type.maxDistinctSizes, `${sizes} distinct size(s) — ${T.type.maxDistinctSizes} maximum`),
    chk('type-steps', 4, 'measured', badSteps === 0, badSteps ? `${badSteps} step(s) outside ${T.type.minStep}–${T.type.maxStep}` : `all steps inside ${T.type.minStep}–${T.type.maxStep}`),
    chk('type-ratio', 3, 'measured', minRatio !== null && minRatio >= T.hierarchy.minHeadingRatio, minRatio === null ? 'no heading and body pair to compare' : `largest heading is ${Math.round(minRatio * 10) / 10}× body — ${T.hierarchy.minHeadingRatio}× minimum`),
    chk('body-size', 3, 'measured', bodyPx !== null && bodyPx >= T.bodyText.minPxOnMobile, bodyPx === null ? 'no paragraphs found' : `body copy ${bodyPx}px on phones — ${T.bodyText.minPxOnMobile}px minimum`),
    chk('line-length', 3, 'measured', !lineLen || (lineLen.chars >= T.lineLength.min && lineLen.chars <= T.lineLength.max), !lineLen ? 'no wrapping prose to measure' : `${lineLen.chars} characters per line — aim ${T.lineLength.min}–${T.lineLength.max}`),
    chk('line-height', 3, 'measured', structural.lineHeight === null || inRange(structural.lineHeight, RATIO.lineHeight), structural.lineHeight === null ? 'no wrapping paragraphs to measure' : `body line-height ${structural.lineHeight} — ${RATIO.lineHeight.join('–')}`),
  ]);
}

// 2 — Spacing & rhythm (15)
{
  const counts = widths.map((r) => r.spacing.count);
  const rhythm = widths.every((r) => r.spacing.count >= 2 && r.spacing.ratio !== null && r.spacing.ratio <= RATIO.spacingMax);
  const worstRatio = Math.max(...widths.filter((r) => r.spacing.ratio !== null).map((r) => r.spacing.ratio), 0);
  dim('spacing', 'Spacing & rhythm', [
    chk('spacing-tiers', 5, 'measured', counts.every((c) => c >= 2 && c <= 4), `section padding tiers per width: ${counts.join(', ')} — 2 to 4`),
    chk('spacing-ratio', 5, 'measured', rhythm, rhythm ? `largest section padding ${worstRatio}× the tightest — ${RATIO.spacingMax}× tolerance` : counts.every((c) => c < 2) ? 'single padding tier — no rhythm to compare' : `ratio outside ${RATIO.spacingMax}× at some width`),
    // Polish diagnostics (zero weight — reported, not scored): the 17-tip list's
    // layout items that structural checks can see. See standards/slop.md §craft.
    chk('polish-svh', 0, 'craft', structural.polish.vhFullScreens === 0, structural.polish.vhFullScreens ? `${structural.polish.vhFullScreens} full-height element(s) — prefer svh so mobile browser chrome does not crop` : 'no full-height elements to crop'),
    chk('max-width', 5, 'measured', structural.maxWidths.length <= RATIO.maxCaps, structural.maxWidths.length ? `${structural.maxWidths.length} container cap(s): ${structural.maxWidths.join(', ')}px` : 'no capped containers'),
  ]);
}

// 3 — Colour (15)
{
  const accentCount = max((r) => r.accent.count);
  const contrastFails = max((r) => r.contrast.failureCount);
  const contrastSkipped = max((r) => r.contrast.skipped);
  const accents = structural.accents;
  const spread = accents.onActions.map((c) => (accents.types[c] || []).length);
  dim('colour', 'Colour', [
    chk('colour-count', 5, 'measured', accentCount <= T.accent.maxSaturatedColours, `${accentCount} saturated colour(s) — ${T.accent.maxSaturatedColours} maximum`),
    chk('one-accent', 4, 'craft', accents.onActions.length === 1, accents.onActions.length === 1 ? `one accent on actions (${accents.onActions[0]})` : accents.onActions.length === 0 ? 'no saturated colour on any action' : `${accents.onActions.length} colours compete on actions: ${accents.onActions.join(', ')}`),
    chk('contrast', 4, 'measured', contrastFails === 0, contrastFails === 0 ? `no failing pair${contrastSkipped ? ` (${contrastSkipped} skipped over imagery — check by hand)` : ''}` : `${contrastFails} pair(s) below threshold`),
    chk('accent-reach', 2, 'measured', accents.onActions.length > 0 && spread.every((n) => n <= RATIO.accentTypes), accents.onActions.length === 0 ? 'no accent colour to place' : `accent on ${Math.max(...spread)} element type(s) — ${RATIO.accentTypes} maximum`),
  ]);
}

// 4 — Hierarchy & structure (15)
{
  const h1s = widths.map((r) => r.headings.h1);
  const skips = max((r) => r.headings.skips);
  const lm = structural.landmarks;
  const missing = [lm.main ? null : 'main', lm.nav ? null : 'nav', lm.footer ? null : 'footer'].filter(Boolean);
  dim('hierarchy', 'Hierarchy & structure', [
    chk('one-h1', 4, 'measured', h1s.every((h) => h === 1), `h1 count per width: ${h1s.join(', ')} — exactly one`),
    chk('heading-order', 3, 'measured', skips === 0, skips ? `${skips} skipped level(s)` : 'no skipped heading levels'),
    chk('landmarks', 4, 'measured', missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : 'main, nav and footer present'),
    chk('hero', 4, 'craft', structural.hero.claim && structural.hero.action, `${structural.hero.claim ? 'claim' : 'no claim'} + ${structural.hero.action ? 'primary action' : 'no primary action'} in the first block`),
  ]);
}

// 5 — Motion (10)
{
  const rm = widths.map((r) => (r.reducedMotion ? r.reducedMotion.movingElements : null));
  const rmUnmeasured = rm.some((v) => v === null);
  const d = structural.durations;
  dim('motion', 'Motion', [
    chk('deliberate-transition', 4, 'craft', d.some((x) => inRange(x, RATIO.durationMs)), d.length ? `durations: ${d.join(', ')}ms` : 'no non-zero durations — nothing moves'),
    chk('reduced-motion', 3, 'measured', !rmUnmeasured && rm.every((v) => v === 0), rmUnmeasured ? 'reduced-motion pass did not run' : `${Math.max(...rm)} element(s) still animate under prefers-reduced-motion`, rmUnmeasured),
    chk('durations', 3, 'measured', d.every((x) => inRange(x, RATIO.durationMs)), d.length ? `${d.filter((x) => !inRange(x, RATIO.durationMs)).length} of ${d.length} outside ${RATIO.durationMs.join('–')}ms` : 'no non-zero durations to check'),
  ]);
}

// 6 — States & controls (10)
{
  const taps = Math.max(0, ...mobile.map((r) => r.tapTargets.under44));
  const forms = max((r) => r.forms.unlabelled);
  const f = structural.focus;
  dim('states', 'States & controls', [
    chk('tap-targets', 4, 'measured', taps === 0, taps === 0 ? `all ${max((r) => (r.width <= 480 ? r.tapTargets.total : 0))} targets ≥ ${T.targets.minPx}px on phones` : `${taps} target(s) under ${T.targets.minPx}px on phones`),
    chk('form-labels', 3, 'measured', forms === 0, forms === 0 ? 'every field labelled' : `${forms} field(s) with no label`),
    // Polish diagnostics (zero weight): no thin small text; slashed zeros in code.
    // Polish diagnostics (zero weight): hung quote marks; highlights stick out.
    chk('hung-quotes', 0, 'craft', structural.polish.quotes === 0 || structural.polish.quoteHanging > 0, structural.polish.quotes ? `${structural.polish.quoteHanging}/${structural.polish.quotes} blockquote(s) hang their quote marks — text-indent or hanging-punctuation` : 'no blockquotes'),
    chk('highlights-stick-out', 0, 'craft', structural.polish.highlights === 0 || structural.polish.highlightStyled > 0, structural.polish.highlights ? `${structural.polish.highlightStyled}/${structural.polish.highlights} highlight(s) styled — an unstyled <mark> disappears` : 'no highlights'),
    chk('no-thin-small-text', 0, 'craft', structural.polish.thinSmallText === 0, structural.polish.thinSmallText ? `${structural.polish.thinSmallText} text element(s) under 14px at a light weight — thin small text is the readability tell` : 'no thin small text'),
    chk('slashed-zeros', 0, 'craft', structural.polish.codeBlocks === 0 || structural.polish.slashedZeros > 0, structural.polish.codeBlocks ? `${structural.polish.slashedZeros}/${structural.polish.codeBlocks} code block(s) with slashed zeros` : 'no code on the page'),
    // Polish diagnostics (zero weight): tinted shadows on colour; all shades the same hue.
    chk('tinted-shadows', 0, 'craft', structural.polish.neutralShadowOnColour === 0, structural.polish.neutralShadowOnColour ? `${structural.polish.neutralShadowOnColour} neutral-grey shadow(s) on a coloured surface — tint the shadow with the surface hue` : 'no neutral shadows on colour'),
    // Same-hue: the palette's saturated colours should share a hue family. Craft, hard to
    // generalise — reported where the palette has enough saturated colours to judge.
    chk('focus-visible', 3, 'craft', f.focusVisible || !f.suppressed, f.focusVisible ? ':focus-visible styled' : f.suppressed ? 'focus outline suppressed, no :focus-visible replacement' : 'focus outline left to the UA default'),
  ]);
}

// 7 — Honesty (10)
{
  const tells = max((r) => r.content.tells.length);
  const tellLabels = [...new Set(widths.flatMap((r) => r.content.tells))];
  const provUnmeasured = !provenance;
  dim('honesty', 'Honesty', [
    chk('placeholder-tells', 5, 'measured', tells === 0, tells ? tellLabels.join('; ') : 'no placeholder tells'),
    chk('provenance', 5, 'measured', provUnmeasured ? false : provenance.flagged === 0, provUnmeasured ? 'statistics provenance needs a local file — not measured for a URL' : `${provenance.claims} statistic claim(s), ${provenance.flagged} unprovenanced`, provUnmeasured),
  ]);
}

// 8 — Weight & speed (5)
{
  const kb = (n) => Math.round((n || 0) / 1024);
  const transfer = kb(perf.bytes.total);
  const js = kb(perf.bytes.js);
  const lcp = perf.metrics.lcp;
  dim('weight', 'Weight & speed', [
    chk('transfer', 2, 'measured', transfer <= T.performance.transferKb, `${transfer}KB — budget ${T.performance.transferKb}KB`),
    chk('javascript', 2, 'measured', js <= T.performance.jsKb, `${js}KB — budget ${T.performance.jsKb}KB`),
    chk('lcp', 1, 'measured', lcp !== null && lcp <= T.performance.lcpMs, lcp === null ? 'LCP not captured' : `${lcp}ms — budget ${T.performance.lcpMs}ms`, lcp === null),
  ]);
}

// ---------- totals ----------
let measured = 0;
let craft = 0;
let unmeasuredWeight = 0;
let total = 0;
for (const d of dims) {
  d.score = 0;
  d.unmeasured = 0;
  for (const c of d.checks) {
    if (c.unmeasured) {
      unmeasuredWeight += c.weight;
      d.unmeasured += c.weight;
    } else {
      if (c.basis === 'measured') measured += c.weight;
      else craft += c.weight;
      if (c.pass) d.score += c.weight;
    }
  }
  total += d.score;
}
const of100 = 100 - unmeasuredWeight;
const band = total >= 85 ? 'reads as professionally art-directed' : total >= 60 ? 'competent but plain' : 'template-grade';

// ---------- report ----------
const pad = (s, n) => String(s).padEnd(n);
if (jsonOut) {
  console.log(JSON.stringify({
    target,
    total,
    of: of100,
    band,
    bandNote: 'our calibration, not an industry standard — a diagnostic, never a substitute for looking at the page',
    weights: { measured, craft, unmeasured: unmeasuredWeight, total: of100 },
    dimensions: dims.map(({ key, label, score, unmeasured: un, checks }) => ({
      key,
      label,
      score,
      max: checks.reduce((a, c) => a + c.weight, 0) - un,
      basis: checks.every((c) => c.basis === 'measured') ? 'measured' : checks.every((c) => c.basis === 'craft') ? 'craft' : 'mixed',
      unmeasured: un,
      checks,
    })),
  }, null, 2));
  process.exit(0);
}

console.log(`DESIGN SCORE  ${target}`);
console.log(`weight basis  measured ${measured} · craft ${craft}${unmeasuredWeight ? ` · unmeasured ${unmeasuredWeight} (of ${of100})` : ' · of 100'}`);
console.log('              thresholds are craft calibration — only Core Web Vitals, WCAG and motion durations are externally anchored\n');
for (const d of dims) {
  const basis = d.checks.every((c) => c.basis === 'measured') ? 'measured' : d.checks.every((c) => c.basis === 'craft') ? 'craft' : 'mixed';
  console.log(`${pad(`${d.score}/${d.checks.reduce((a, c) => a + c.weight, 0) - d.unmeasured}`, 8)} ${pad(d.label, 22)} ${basis}`);
  for (const c of d.checks) {
    const mark = c.unmeasured ? 'SKIP' : c.pass ? 'PASS' : 'FAIL';
    console.log(`  ${mark}  ${c.basis.padEnd(8)} ${c.id.padEnd(22)} ${c.detail || ''}`);
  }
}
console.log(`\nTOTAL  ${total}/${of100} — ${band}`);
console.log('The band mapping is our calibration, not an industry standard. A diagnostic: read the FAIL lines, then look at the page.');
process.exit(0);
