#!/usr/bin/env node
// SPEC §6 rule 2 — "Numbers need a producer": every statistic presented on a public page must
// resolve to a committed source, or it is fabricated. This is a checker, not prose, because
// prose has no enforcement power (SPEC §6).
//
// A hit is a claim presented as a statistic:
//   - an element carrying data-target-value, data-count or data-counter — a hardcoded counter
//     target is fabricated by definition, whatever the number later animates up to;
//   - a text node matching a statistic pattern ("10,000+ customers", "20k users", "45%").
// Each hit must carry data-provenance="<path-or-url>" on itself or on the nearest ancestor that
// has one. Exit 0 when every hit is provenanced, 1 with the list otherwise, 2 on usage or IO
// errors. --json is for machine use.
//
// Dependency-free by design: a regex scan over the HTML with a small tag walker that tracks the
// open elements, so provenance inheritance is real. It is not a full HTML parser — it is a gate
// for well-formed shipped pages. Contents of <script> and <style> and comments are not scanned.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const USAGE = 'usage: node scripts/check-provenance.mjs <file.html|dir ...> [--json]';

const VOID = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);
const COUNTER_ATTRS = ['data-target-value', 'data-count', 'data-counter'];

// The word-statistic pattern. `\b` cannot follow `%` (a non-word character), so the boundary
// sits behind each word alternative instead of after every one — "45%" and "20k users" both
// match, which a literal `\b…\b` form silently never does for percentages.
const STAT_RE = /\b\d[\d,.]*\s*(?:%|k\b|m\b|users\b|customers\b|clients\b|projects\b|team members\b)/gi;
const PLUS_RE = /\b\d+\+/g;

// Wider net: a number presented as an achievement, a rating, a year-of-founding, or a headcount
// is as fabricated as a user count when it has no source. Each pattern requires a quantity word
// next to the number so ordinary prose ("3 offices in 2024") only trips when it reads as a claim.
const CLAIM_RES = [
  /\b(?:over|more than|up to|nearly|trusted by|serving)\s+\d[\d,.]*/gi,
  /\b\d[\d,.]*\s*(?:stars?|reviews?|countries|people|employees|staff|members|offices|customers|clients|partners|awards|downloads|installs|subscribers|followers|locations|years)\b/gi,
  /\b\d+(?:\.\d+)?\s*(?:out of|\/)\s*5\b/gi,
  /\b\d[\d,.]*\s*(?:k|m)\b/gi,
];

// Testimonial shape: a blockquote (or quote-marked text) attributed to a named person, or a
// name-plus-role line. A fabricated testimonial is the pack's own documented failure mode, and the
// statistics patterns below cannot see it because there is no number in it.
const TESTIMONIAL_ATTR = /\b(?:testimonial|quote|review|author|cite)\b/i;
const PERSON_LINE = /^\s*[A-Z][a-z]+(?:\s+[A-Z][a-z'-]+){1,2}\s*[—–\-|]\s*[^<]{3,80}$/;

// Attribute-borne claims: alt text, meta content, aria-label, title. A fabricated stat hidden in
// an attribute is still a fabricated claim — search engines and screen readers read it out.
const CLAIM_ATTRS = ['alt', 'content', 'aria-label', 'title', 'value', 'placeholder'];

// JSON-LD and microdata make machine-readable claims; a fabricated aggregateRating is the exact
// pattern Google penalises. Numbers inside these attributes count as claims.
const STRUCTURED_ATTRS = ['itemprop', 'aggregaterating', 'ratingvalue', 'reviewcount'];

const ATTR_RE = /([a-zA-Z_][a-zA-Z0-9_:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const TAG_RE = /<!--[\s\S]*?-->|<[^>]*>/g;

function collect(dir, out) {
  const names = readdirSync(dir).sort();
  for (const name of names) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) collect(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
}

// Parse the attribute region of a tag into a lowercase key → value map.
function parseAttrs(body) {
  const attrs = {};
  for (const m of body.matchAll(ATTR_RE)) {
    const key = m[1].toLowerCase();
    const value = m[2] ?? m[3] ?? m[4] ?? '';
    if (!(key in attrs) || (value && !attrs[key])) attrs[key] = value;
  }
  return attrs;
}

// Merge overlapping match ranges so one claim is counted once even when two patterns see it.
function statRanges(text) {
  const ranges = [];
  const patterns = [STAT_RE, PLUS_RE, ...CLAIM_RES];
  for (const re of patterns) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) ranges.push([m.index, m.index + m[0].length]);
  }
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const r of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && r[0] <= prev[1]) prev[1] = Math.max(prev[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

function scan(file, html) {
  const lines = [];
  for (let i = 0; i < html.length; i++) if (html[i] === '\n') lines.push(i);
  const lineAt = (pos) => {
    let lo = 0;
    let hi = lines.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (lines[mid] < pos) lo = mid + 1;
      else hi = mid;
    }
    return lo + 1;
  };

  // A declared sample page may show invented testimonials, because it says so. Statistics still
  // need provenance: "sample" does not turn 10,000+ customers into a truth.
  const declaredSample = /\b(?:demo content|sample content|placeholders?)\b/i.test(html);
  const hits = [];
  const stack = []; // { name, prov } for every currently open element

  // The nearest open element carrying a non-empty data-provenance, innermost first.
  const provenanceOf = () => {
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i].prov) return stack[i].prov;
    return null;
  };
  const record = (line, kind, excerpt, provenance) =>
    hits.push({ file, line, kind, excerpt, provenance: provenance || null });

  let last = 0;
  for (const m of html.matchAll(TAG_RE)) {
    // The text node between the previous tag and this one.
    const text = html.slice(last, m.index);
    last = m.index + m[0].length;
    const inside = stack[stack.length - 1];
    // Pages commit their stats in JS as often as in markup: `users = 2400`, `rating: 4.9`.
    if (text && inside?.name === 'script') {
      const assign = /\b(?:users|customers|clients|projects|members|downloads|subscribers|reviews|rating)\w*\s*[:=]\s*\d[\d,.]*/gi;
      for (const sm of text.matchAll(assign)) {
        record(lineAt(m.index - text.length + sm.index), 'script-stat', sm[0].replace(/\s+/g, ' ').slice(0, 60), provenanceOf());
      }
    }
    if (text && inside?.name !== 'script' && inside?.name !== 'style') {
      // A blockquote or a person-line is a testimonial claim. Provenance required, like any stat.
      if (!declaredSample && (inside?.name === 'blockquote' || inside?.name === 'cite' || inside?.name === 'figure')) {
        const t = text.trim();
        if (t.length > 20) record(lineAt(m.index - text.length), 'testimonial', t.slice(0, 60), provenanceOf());
      }
      if (!declaredSample) {
        for (const rawLine of text.split('\n')) {
          if (PERSON_LINE.test(rawLine.trim())) {
            record(lineAt(m.index - text.length), 'testimonial-attribution', rawLine.trim().slice(0, 60), provenanceOf());
          }
        }
      }
      for (const [start, end] of statRanges(text)) {
        // Show the claim in its sentence, not the bare match: "000+" alone does not tell the
        // author which line to provenance.
        const from = Math.max(0, start - 30);
        const to = Math.min(text.length, end + 30);
        const excerpt = text
          .slice(from, to)
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 60);
        record(lineAt(m.index + start), 'stat', excerpt, provenanceOf());
      }
    }

    const tag = m[0];
    if (tag.startsWith('<!--') || tag.startsWith('<!')) continue;
    const nameMatch = tag.match(/^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/);
    if (!nameMatch) continue;
    const name = nameMatch[2].toLowerCase();

    if (nameMatch[1]) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].name === name) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const body = tag.slice(1 + name.length, tag.endsWith('>') ? -1 : undefined).replace(/\/$/, '');
    const attrs = parseAttrs(body);
    const prov = attrs['data-provenance'] || '';
    const line = lineAt(m.index);

    // A source is only a source if it exists. A file path must resolve; a URL must be a URL.
    // Without this, `data-provenance="made-up.md"` launders any invented statistic — the exact
    // failure the checker exists to prevent (found by audit, 2026-12-09).
    if (prov && !/^https?:\/\//.test(prov)) {
      // Resolve against the page's own directory first (a provenance path is written relative to
      // the page), then the working directory, then one level up.
      const pageDir = dirname(resolve(file));
      const resolved = [resolve(pageDir, prov), resolve(process.cwd(), prov), resolve(pageDir, '..', prov)];
      if (!resolved.some((f) => existsSync(f))) record(line, 'bad-provenance', `${prov} does not exist`, null);
    }

    if (COUNTER_ATTRS.some((k) => attrs[k] && attrs[k].trim() !== '')) {
      const excerpt = (tag.length > 60 ? `${tag.slice(0, 57)}…>` : tag).replace(/\s+/g, ' ');
      record(line, 'counter', excerpt, prov || provenanceOf());
    }

    // A statistic hidden in alt text, meta content, an aria-label or a title is still a claim:
    // search engines index it and screen readers say it out loud.
    for (const key of CLAIM_ATTRS) {
      const value = attrs[key];
      if (!value) continue;
      const ranges = statRanges(value);
      if (!ranges.length) continue;
      const excerpt = `${key}="${value.replace(/\s+/g, ' ').slice(0, 57)}"`;
      record(line, 'attr-stat', excerpt, prov || provenanceOf());
    }

    // JSON-LD / microdata ratings and counts are machine-readable claims, the exact pattern
    // search engines act on. Any number under a rating/count property needs provenance.
    const structured = STRUCTURED_ATTRS.find((k) => attrs[k]);
    if (structured && /\d/.test(attrs[structured] || '')) {
      record(line, 'structured-claim', `${structured}="${String(attrs[structured]).slice(0, 40)}"`, prov || provenanceOf());
    }

    if (!tag.endsWith('/>') && !VOID.has(name)) stack.push({ name, prov });
  }

  return hits;
}

// ---------- run ----------

const args = process.argv.slice(2);
const json = args.includes('--json');
const inputs = args.filter((a) => a !== '--json');

if (!inputs.length) {
  console.error(USAGE);
  process.exit(2);
}

const files = [];
for (const input of inputs) {
  let st;
  try {
    st = statSync(input);
  } catch {
    console.error(`✖ ${input}: no such file or directory`);
    process.exit(2);
  }
  if (st.isDirectory()) collect(input, files);
  else if (input.endsWith('.html')) files.push(input);
  else {
    console.error(`✖ ${input}: not an .html file or a directory`);
    console.error(USAGE);
    process.exit(2);
  }
}
files.sort();

const hits = [];
for (const file of files) {
  try {
    hits.push(...scan(file, readFileSync(file, 'utf8')));
  } catch (err) {
    console.error(`✖ ${file}: not readable (${err.message})`);
    process.exit(2);
  }
}
const violations = hits.filter((h) => !h.provenance);

if (json) {
  console.log(
    JSON.stringify(
      {
        ok: violations.length === 0,
        files: files.length,
        claims: hits.length,
        flagged: violations.length,
        violations,
        hits,
      },
      null,
      2,
    ) + '\n',
  );
} else {
  for (const v of violations) {
    console.error(`${v.file}:${v.line}: unprovenanced ${v.kind} — ${v.excerpt}`);
  }
  if (violations.length) {
    console.error(
      `\n✖ ${violations.length} of ${hits.length} claim(s) unprovenanced — add data-provenance="<committed source or URL>" or remove the claim.`,
    );
  } else {
    console.log(`✓ provenance: ${hits.length} claim(s) across ${files.length} file(s), all provenanced.`);
  }
}

process.exit(violations.length ? 1 : 0);
