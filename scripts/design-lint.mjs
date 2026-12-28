#!/usr/bin/env node
// The DESIGN.md gate (SPEC §4 asset type 3 "design manifest", SPEC §5
// utilisation gate). Validates one DESIGN.md file against the format vendored
// from google-labs-code/design.md @ a99ad14 (Apache-2.0, see
// assets/manifest/design-md/LICENSE-NOTICE.md), plus the pack's own contract:
//
//   structure   required front-matter keys present and typed (version, name,
//               brief, colors, typography); duplicate and typo keys rejected
//   brief       the six discovery answers present and non-empty
//   tokens      the token tree converts losslessly to DTCG 2025.10 (validated
//               against schemas/dtcg-2025.10.schema.json, the same Ajv
//               approach as scripts/check-tokens.mjs — no new deps) and
//               matches the pack shape rules: 6-digit-hex colors, px/rem
//               dimensions (em is rejected), motion tokens carry duration,
//               delay and timingFunction
//   accent      exactly ONE color token named `accent` (SPEC: one accent,
//               used for the primary action; accent-ink/accent-soft are
//               dependants, not extra accents)
//   contrast    every declared component text/background pair reaches 4.5:1
//               (WCAG 2.x relative luminance, computed in plain JS)
//   orphans     no token declared but never referenced by a section or
//               component; no `{token}` reference that is not declared
//               (`brief.*` references are the reserved landing syntax)
//   utilisation every brief answer lands in its mapped section(s) via a
//               `` `{brief.<field>}` `` reference: purpose → Overview,
//               audience → Voice & Content Strategy, industry → Colors or
//               Typography, tone → Typography or Motion & Micro-interaction,
//               success_criterion → Overview on a line containing a number,
//               chosen_direction → Overview. A landing line marked "(default"
//               does not count — the gate wants the answer actually used.
//
// Exit 0 clean, 1 findings, 2 usage (bad arguments or unreadable file).
// `--json` prints the structured report instead of human lines.
//
// YAML is parsed with an indentation-based block subset (nested maps, scalars,
// quoted strings, comments, `- item` lists). Anchors, flow maps and multiline
// scalars are not parsed — the pack template stays inside the subset on
// purpose, so the gate and the template cannot drift.

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DTCG_SCHEMA = join(ROOT, 'schemas/dtcg-2025.10.schema.json');

// ------------------------------------------------------------------ usage ---

const args = process.argv.slice(2);
const json = args.includes('--json');
const positional = args.filter((a) => !a.startsWith('--'));
const unknownFlags = args.some((a) => a !== '--json' && a.startsWith('--'));
if (positional.length > 1 || unknownFlags) {
  console.error('Usage: node scripts/design-lint.mjs [path/to/DESIGN.md] [--json]');
  process.exit(2);
}
let file = positional[0] || null;
if (!file) {
  const local = join(process.cwd(), 'DESIGN.md');
  if (statSync(local, { throwIfNoEntry: false })?.isFile()) file = local;
}
if (!file) {
  console.error('Usage: node scripts/design-lint.mjs [path/to/DESIGN.md] [--json]');
  console.error('No DESIGN.md in the current directory; pass a path.');
  process.exit(2);
}
let text;
try {
  text = readFileSync(file, 'utf8');
} catch (err) {
  console.error(`cannot read ${file}: ${err.message}`);
  process.exit(2);
}

// --------------------------------------------------------------- findings ---

const findings = [];
const declared = new Set(); // every declared token path
const declaredValues = new Map(); // token path -> raw value
const usedRefs = new Set(); // token paths referenced in prose or components
let dtcgValid = true;

function add(rule, severity, message, path) {
  findings.push({ rule, severity, message, ...(path ? { path } : {}) });
}
const error = (rule, message, path) => add(rule, 'error', message, path);
const warn = (rule, message, path) => add(rule, 'warning', message, path);
const info = (rule, message, path) => add(rule, 'info', message, path);

// ------------------------------------------------- YAML subset (block maps) --

function stripComment(line) {
  let inQuote = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuote) {
      if (c === inQuote) inQuote = null;
    } else if (c === '"' || c === "'") {
      inQuote = c;
    } else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function scalar(raw, label, lineNo) {
  const v = raw.trim();
  if (v === '') return null;
  const q = v.match(/^"(.*)"$/) || v.match(/^'(.*)'$/);
  if (q) return q[1];
  if (/^-?\d+(?:\.\d+)?$/.test(v)) return Number(v);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null') return null;
  if (v.includes(': ') || v.endsWith(':')) {
    throw new Error(`${label}: unparsable YAML value at line ${lineNo}: ${JSON.stringify(v)} — quote the value`);
  }
  return v;
}

function parseYamlBlock(block, label) {
  const lines = [];
  for (const [i, raw] of block.replace(/\t/g, '  ').split('\n').entries()) {
    const clean = stripComment(raw);
    if (clean.trim() === '') continue;
    lines.push({ indent: clean.match(/^ */)[0].length, text: clean.trim(), line: i + 1 });
  }
  let pos = 0;

  function parseLevel() {
    const out = {};
    const entryIndent = lines[pos].indent;
    while (pos < lines.length && lines[pos].indent === entryIndent) {
      const { text: entry, line } = lines[pos];
      const m = entry.match(/^("(?:[^"]*)"|'(?:[^']*)'|[^:#]+):(?:\s+(.*))?$/);
      if (!m) throw new Error(`${label}: unparsable YAML line at line ${line}: ${JSON.stringify(entry)}`);
      pos++;
      const key = m[1].trim().replace(/^["']|["']$/g, '');
      if (key in out) throw new Error(`${label}: duplicate key "${key}" at line ${line}`);
      const value = m[2] ?? '';
      if (value.trim() !== '') {
        out[key] = scalar(value, label, line);
      } else if (pos < lines.length && lines[pos].indent > entryIndent) {
        if (lines[pos].text.startsWith('- ')) {
          const itemIndent = lines[pos].indent;
          const items = [];
          while (pos < lines.length && lines[pos].indent === itemIndent && lines[pos].text.startsWith('- ')) {
            items.push(scalar(lines[pos].text.slice(2), label, lines[pos].line));
            pos++;
          }
          out[key] = items;
        } else {
          out[key] = parseLevel();
        }
      } else {
        out[key] = null;
      }
    }
    if (pos < lines.length && lines[pos].indent > entryIndent) {
      throw new Error(`${label}: inconsistent indentation at line ${lines[pos].line} (expected ${entryIndent} spaces)`);
    }
    return out;
  }

  if (lines.length === 0) return {};
  return parseLevel();
}

// ------------------------------------------------------- document splitting --

function splitDocument(source, label) {
  const lines = source.split('\n');
  if (lines[0]?.trim() !== '---') {
    throw new Error(`${label}: must start with a --- front-matter fence`);
  }
  const end = lines.indexOf('---', 1);
  if (end === -1) throw new Error(`${label}: front matter is not closed with ---`);
  return { front: parseYamlBlock(lines.slice(1, end).join('\n'), label), body: lines.slice(end + 1).join('\n') };
}

// ----------------------------------------------------------- token helpers ---

const TOKEN_CATEGORIES = ['colors', 'typography', 'spacing', 'rounded', 'motion'];
const COMPOSITE = new Set(['typography', 'motion']); // tokens whose value is a map

function flatten(node, prefix, out, seen) {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (seen.has(path)) throw new Error(`duplicate token path "${path}"`);
    seen.add(path);
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, path, out, seen);
    } else {
      out.push({ path, value });
    }
  }
}

function flattenComposite(node, prefix, out, seen) {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (seen.has(path)) throw new Error(`duplicate token path "${path}"`);
    seen.add(path);
    out.push({ path, value });
  }
}

// Returns { dim } for a px/rem dimension, { em: true } for em (reported by the
// caller with its own message), or null for anything else.
function dimension(value) {
  if (typeof value !== 'string') return null;
  const m = value.match(/^(-?\d+(?:\.\d+)?)(px|rem|em)$/);
  if (!m) return null;
  return { dim: { value: Number(m[1]), unit: m[2] }, em: m[2] === 'em' };
}

function reportDim(value, path, what, e) {
  if (e && e.em) {
    error('token-shape', `${path}: "${value}" — dimensions must be px or rem (em is not DTCG-convertible at the pack's scale)`, path);
  } else {
    error('token-shape', `${path}: ${JSON.stringify(value)} — ${what}`, path);
  }
}

function parseColorHex(value) {
  if (typeof value !== 'string') return null;
  const m = value.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (!m) return null;
  const hex6 = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const components = [0, 2, 4].map((i) => Number((parseInt(hex6.slice(i, i + 2), 16) / 255).toFixed(4)));
  return { hex: `#${hex6.toLowerCase()}`, components };
}

const NAMED_BEZIERS = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};

function parseBezier(raw) {
  const v = String(raw).trim();
  if (NAMED_BEZIERS[v]) return NAMED_BEZIERS[v];
  const m = v.match(/^cubic-bezier\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/);
  return m ? m.slice(1).map(Number) : null;
}

function parseDuration(value, path, kind) {
  const m = typeof value === 'string' ? value.match(/^(\d+(?:\.\d+)?)(ms|s)$/) : null;
  if (!m) {
    error('token-shape', `${path}: ${JSON.stringify(value)} — ${kind} must be a duration with an ms or s unit (e.g. 120ms)`, path);
    return null;
  }
  return { value: Number(m[1]), unit: m[2] };
}

// WCAG 2.x relative luminance and contrast from sRGB hex.
function luminance(hex) {
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrastRatio(hexA, hexB) {
  const [l1, l2] = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

// --------------------------------------------------------------- sections ---

const SECTIONS = [
  { canonical: 'Overview', aliases: ['overview', 'brand & style'] },
  { canonical: 'Colors', aliases: ['colors'] },
  { canonical: 'Typography', aliases: ['typography'] },
  { canonical: 'Layout', aliases: ['layout', 'layout & spacing'] },
  { canonical: 'Elevation & Depth', aliases: ['elevation & depth', 'elevation'] },
  { canonical: 'Shapes', aliases: ['shapes'] },
  { canonical: 'Motion & Micro-interaction', aliases: ['motion & micro-interaction', 'motion & micro-interactions', 'motion'] },
  { canonical: 'Voice & Content Strategy', aliases: ['voice & content strategy'] },
  { canonical: 'Components', aliases: ['components'] },
  { canonical: "Do's and Don'ts", aliases: ["do's and don'ts", "dos and don'ts"] },
];

function canonicalSection(heading) {
  const norm = heading.trim().toLowerCase();
  const hit = SECTIONS.find((s) => s.aliases.includes(norm));
  return hit ? hit.canonical : null;
}

function parseSections(bodyText) {
  const out = [];
  const parts = bodyText.split(/^## +(.+)$/m);
  for (let i = 1; i < parts.length; i += 2) {
    out.push({ heading: parts[i].trim(), text: parts[i + 1] || '' });
  }
  return out;
}

function codeSpans(textPiece) {
  return [...textPiece.matchAll(/`([^`\n]+)`/g)].map((m) => m[1].trim());
}

// ------------------------------------------------------------ utilisation ---

const BRIEF_FIELDS = [
  { field: 'purpose', sections: ['Overview'], hint: 'a positioning / hero line in Overview' },
  { field: 'audience', sections: ['Voice & Content Strategy'], hint: 'a register line in Voice & Content Strategy' },
  { field: 'industry', sections: ['Colors', 'Typography'], hint: 'a palette or type rationale in Colors or Typography' },
  { field: 'tone', sections: ['Typography', 'Motion & Micro-interaction'], hint: 'a typography or motion choice in Typography or Motion & Micro-interaction' },
  { field: 'success_criterion', sections: ['Overview'], hint: 'a measurable line (containing a number) in Overview' },
  { field: 'chosen_direction', sections: ['Overview'], hint: 'the locked direction in Overview' },
];
const BRIEF_FIELD_NAMES = BRIEF_FIELDS.map((f) => f.field);

// ------------------------------------------------------------ conversion ----

function convertToken(category, value, path) {
  if (category === 'colors') {
    const hex = parseColorHex(value);
    if (!hex) {
      error('token-shape', `${path}: ${JSON.stringify(value)} — colors must be 6-digit hex (#RRGGBB; #RGB expands) so the lint can convert to DTCG srgb and compute contrast`, path);
      return { $type: 'color', $value: value };
    }
    return { $type: 'color', $value: { colorSpace: 'srgb', components: hex.components, hex: hex.hex } };
  }
  if (category === 'typography') {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      error('token-shape', `${path}: typography tokens must be a map (fontFamily, fontSize, …)`, path);
      return { $type: 'typography', $value: value };
    }
    for (const key of Object.keys(value)) {
      if (!['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing'].includes(key)) {
        error('token-shape', `${path}.${key}: unknown typography property (allowed: fontFamily, fontSize, fontWeight, lineHeight, letterSpacing)`, `${path}.${key}`);
      }
    }
    const fam = value.fontFamily;
    if (fam !== undefined && typeof fam !== 'string'
      && !(Array.isArray(fam) && fam.length > 0 && fam.every((f) => typeof f === 'string'))) {
      error('token-shape', `${path}.fontFamily must be a font name or an array of font names`, `${path}.fontFamily`);
    }
    for (const needed of ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight']) {
      if (!(needed in value)) {
        error('token-shape', `${path}: typography tokens need all five properties — ${needed} is missing (the DTCG typography value requires fontFamily, fontSize, fontWeight, lineHeight and letterSpacing)`, path);
      }
    }
    if ('fontSize' in value) {
      const size = dimension(value.fontSize);
      if (!size || size.em) reportDim(value.fontSize, `${path}.fontSize`, 'fontSize must be a px or rem dimension (e.g. 16px)', size);
    }
    if ('fontWeight' in value) {
      const w = value.fontWeight;
      const named = ['thin', 'hairline', 'extra-light', 'ultra-light', 'light', 'normal', 'regular', 'book', 'medium', 'semi-bold', 'demi-bold', 'bold', 'extra-bold', 'ultra-bold', 'black', 'heavy', 'extra-black', 'ultra-black'];
      if (!(typeof w === 'number' && w >= 1 && w <= 1000) && !(typeof w === 'string' && named.includes(w))) {
        error('token-shape', `${path}.fontWeight: ${JSON.stringify(w)} — must be a number 1–1000 or a named weight (e.g. "bold")`, `${path}.fontWeight`);
      }
    }
    if ('lineHeight' in value && typeof value.lineHeight !== 'number') {
      error('token-shape', `${path}.lineHeight: ${JSON.stringify(value.lineHeight)} — must be a unitless number (the DTCG typography value takes lineHeight as a fontSize multiplier)`, `${path}.lineHeight`);
    }
    if ('letterSpacing' in value) {
      const ls = dimension(value.letterSpacing);
      if (!ls || ls.em) reportDim(value.letterSpacing, `${path}.letterSpacing`, 'letterSpacing must be a px or rem dimension (e.g. 1px)', ls);
    }
    const dv = {};
    if (fam !== undefined) dv.fontFamily = fam;
    if ('fontSize' in value) {
      const size = dimension(value.fontSize);
      if (size && !size.em) dv.fontSize = size.dim;
    }
    if ('fontWeight' in value) dv.fontWeight = value.fontWeight;
    if ('lineHeight' in value) dv.lineHeight = value.lineHeight;
    if ('letterSpacing' in value) {
      const ls = dimension(value.letterSpacing);
      if (ls && !ls.em) dv.letterSpacing = ls.dim;
    }
    return { $type: 'typography', $value: dv };
  }
  if (category === 'spacing') {
    if (typeof value === 'number') return { $type: 'number', $value: value };
    const d = dimension(value);
    if (!d || d.em) {
      reportDim(value, path, 'spacing must be a px or rem dimension, or a unitless count', d);
      return { $type: 'dimension', $value: value };
    }
    return { $type: 'dimension', $value: d.dim };
  }
  if (category === 'rounded') {
    const d = dimension(value);
    if (!d || d.em) {
      reportDim(value, path, 'rounded must be a px or rem dimension (e.g. 8px)', d);
      return { $type: 'dimension', $value: value };
    }
    return { $type: 'dimension', $value: d.dim };
  }
  // motion
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    error('token-shape', `${path}: motion tokens must be a map (duration, delay, timingFunction)`, path);
    return { $type: 'transition', $value: value };
  }
  if (!('duration' in value) || !('delay' in value) || !('timingFunction' in value)) {
    error('token-shape', `${path}: motion tokens need duration, delay and timingFunction (the DTCG transition value requires all three)`, path);
    return { $type: 'transition', $value: value };
  }
  const duration = parseDuration(value.duration, `${path}.duration`, 'duration');
  const delay = parseDuration(value.delay, `${path}.delay`, 'delay');
  const bezier = parseBezier(value.timingFunction);
  if (!bezier) {
    error('token-shape', `${path}.timingFunction: ${JSON.stringify(value.timingFunction)} — must be a named easing (linear, ease, ease-in, ease-out, ease-in-out) or cubic-bezier(x1, y1, x2, y2)`, `${path}.timingFunction`);
  }
  const dv = {};
  if (duration) dv.duration = duration;
  if (delay) dv.delay = delay;
  if (bezier) dv.timingFunction = bezier;
  return { $type: 'transition', $value: dv };
}

function setPath(tree, path, token) {
  const segs = path.split('.');
  let node = tree;
  for (let i = 0; i < segs.length - 1; i++) {
    if (typeof node[segs[i]] !== 'object' || node[segs[i]] === null || Array.isArray(node[segs[i]])) {
      node[segs[i]] = {}; // a token/group path conflict; the schema will report it
    }
    node = node[segs[i]];
  }
  node[segs[segs.length - 1]] = token;
}

// ------------------------------------------------------------------- lint ---

let doc;
try {
  doc = splitDocument(text, file);
} catch (err) {
  error('structure', err.message);
  finish();
}
const front = doc.front;
const body = doc.body;

// Interleaved ```yaml blocks merge into the front-matter tree; a top-level key
// defined twice is an error per the upstream spec.
const yamlBlocks = [...body.matchAll(/^```yaml\n([\s\S]*?)^```$/gm)].map((m) => m[1]);
for (const [i, block] of yamlBlocks.entries()) {
  let parsed;
  try {
    parsed = parseYamlBlock(block, `${file}: yaml block ${i + 1}`);
  } catch (err) {
    error('structure', err.message);
    finish();
  }
  for (const key of Object.keys(parsed)) {
    if (key in front) {
      error('structure', `top-level key "${key}" is defined both in front matter and in a yaml code block (the spec rejects duplicate top-level keys)`);
    } else {
      front[key] = parsed[key];
    }
  }
}

// --- structure: required keys, present and typed ---
const REQUIRED_KEYS = ['version', 'name', 'brief', 'colors', 'typography'];
const KNOWN_KEYS = ['version', 'name', 'description', 'omitted', 'brief', 'colors', 'typography', 'spacing', 'rounded', 'motion', 'components'];

for (const key of REQUIRED_KEYS) {
  if (!(key in front) || front[key] === null) {
    error('structure', `required front-matter key "${key}" is missing`);
  }
}
if ('version' in front && front.version !== null && typeof front.version !== 'string') {
  error('structure', `"version" must be a string (the spec's current version is "alpha")`);
}
if ('name' in front && front.name !== null) {
  if (typeof front.name !== 'string') error('structure', '"name" must be a string');
  else if (front.name.trim() === '') error('structure', '"name" must not be empty');
}
for (const key of Object.keys(front)) {
  if (KNOWN_KEYS.includes(key)) continue;
  const dist = levenshtein(key, KNOWN_KEYS);
  if (dist <= 2) {
    error('structure', `unknown top-level key "${key}" — looks like a typo of "${nearest(key, KNOWN_KEYS)}"`);
  } else {
    info('structure', `custom top-level extension key "${key}" — preserved, not part of the spec`);
  }
}

// --- brief: six discovery answers, present and non-empty ---
const brief = front.brief;
const briefIsMap = brief !== null && typeof brief === 'object' && !Array.isArray(brief);
if (!briefIsMap) {
  error('brief-field', '"brief" must be a map of the six discovery answers');
}
for (const { field } of BRIEF_FIELDS) {
  const value = briefIsMap ? brief[field] : undefined;
  if (typeof value !== 'string' || value.trim() === '') {
    error('brief-field', `brief.${field} is missing or empty (a required SPEC §5 discovery answer)`, `brief.${field}`);
  }
}

// --- tokens: flatten, shape-check, convert to DTCG ---
const dtcgTree = { $schema: 'https://www.designtokens.org/schemas/2025.10/format.json' };

for (const category of TOKEN_CATEGORIES) {
  const node = front[category];
  if (node === undefined || node === null) {
    info('missing-sections', `no "${category}" tokens declared (optional, but agents will fall back to defaults)`);
    continue;
  }
  if (typeof node !== 'object' || Array.isArray(node)) {
    error('token-shape', `"${category}" must be a map of tokens`);
    continue;
  }
  const leaves = [];
  try {
    (COMPOSITE.has(category) ? flattenComposite : flatten)(node, category, leaves, declared);
  } catch (err) {
    error('token-shape', `${category}: ${err.message}`);
    continue;
  }
  // Flat and grouped keys that would produce the same CSS custom property are
  // a collision per the spec (colors.primary-light vs colors.primary.light).
  const cssNames = new Map();
  for (const { path } of leaves) {
    const css = path.replace(/\./g, '-');
    if (cssNames.has(css)) {
      error('token-shape', `${category}: "${path}" and "${cssNames.get(css)}" both flatten to the same custom property (flat/group collision; the spec rejects it)`);
    }
    cssNames.set(css, path);
  }
  const beforeErrors = findings.length;
  for (const { path, value } of leaves) {
    declared.add(path);
    declaredValues.set(path, value);
    const token = convertToken(category, value, path);
    // A token that already failed the shape check stays out of the DTCG tree —
    // otherwise every Ajv oneOf branch cascades into noise.
    if (findings.length === beforeErrors) setPath(dtcgTree, path, token);
  }
}

// --- components: shape-check properties, collect refs, collect pairs ---
const pairs = new Map(); // component -> { bg?: {kind, ...}, fg?: {kind, ...} }
const components = front.components;
if (components === undefined || components === null) {
  info('missing-sections', 'no "components" declared — nothing to contrast-check and no component consumer for tokens');
} else if (typeof components !== 'object' || Array.isArray(components)) {
  error('token-shape', '"components" must be a map of component → property map');
} else {
  for (const [name, props] of Object.entries(components)) {
    const entry = pairs.get(name) || {};
    if (props === null || typeof props !== 'object' || Array.isArray(props)) {
      error('token-shape', `components.${name}: must be a map of property → value`, `components.${name}`);
      continue;
    }
    for (const [prop, raw] of Object.entries(props)) {
      const label = `components.${name}.${prop}`;
      const value = typeof raw === 'string' ? raw.trim() : raw;
      const ref = typeof value === 'string' ? value.match(/^\{([a-zA-Z][a-zA-Z0-9.-]*)\}$/) : null;
      if (ref) {
        usedRefs.add(ref[1]);
        if (prop === 'backgroundColor') entry.bg = { kind: 'ref', ref: ref[1], label: value };
        if (prop === 'textColor') entry.fg = { kind: 'ref', ref: ref[1], label: value };
        continue;
      }
      if (prop === 'backgroundColor' || prop === 'textColor') {
        const hex = parseColorHex(value);
        if (!hex) {
          error('token-shape', `${label}: ${JSON.stringify(value)} — ${prop} must be 6-digit hex or a {colors.*} reference`, label);
        } else if (prop === 'backgroundColor') {
          entry.bg = { kind: 'literal', hex: hex.hex, label: JSON.stringify(value) };
        } else {
          entry.fg = { kind: 'literal', hex: hex.hex, label: JSON.stringify(value) };
        }
        continue;
      }
      if (prop === 'typography') {
        error('token-shape', `${label}: typography must be a {typography.*} reference`, label);
        continue;
      }
      if (['rounded', 'padding', 'size', 'height', 'width'].includes(prop)) {
        const d = dimension(value);
        if (!d || d.em) reportDim(value, label, `${prop} must be a px or rem dimension (e.g. 12px)`, d);
        continue;
      }
      warn('token-shape', `${label}: unknown component property "${prop}" (the spec accepts it with a warning)`, label);
    }
    pairs.set(name, entry);
  }
}

// --- accent count: exactly one color token named `accent` ---
const accentCount = [...declared].filter((p) => p === 'colors.accent').length;
if (accentCount !== 1) {
  error('accent-count', `accent count is ${accentCount} — exactly one color token named "accent" is required (dependants like accent-ink or accent-soft don't count)`, 'colors.accent');
}

// --- body references: prose code spans (brief.* excluded) ---
const sections = parseSections(body);
for (const section of sections) {
  for (const span of codeSpans(section.text)) {
    const m = span.match(/^\{([a-zA-Z][a-zA-Z0-9.-]*)\}$/);
    if (!m) continue;
    if (m[1].startsWith('brief.')) {
      const field = m[1].slice('brief.'.length);
      if (!BRIEF_FIELD_NAMES.includes(field)) {
        info('utilisation', `\`{brief.${field}}\` references a field the brief does not define (expected one of: ${BRIEF_FIELD_NAMES.join(', ')})`);
      }
    } else {
      usedRefs.add(m[1]);
    }
  }
}

// --- orphans: declared but unused, used but undeclared ---
for (const ref of usedRefs) {
  if (!declared.has(ref)) {
    error('broken-ref', `broken token reference: {${ref}} is not declared`, ref);
  }
}
for (const path of declared) {
  if (!usedRefs.has(path)) {
    error('orphan-token', `orphan token: ${path} is declared but never referenced by a section or component`, path);
  }
}

// --- contrast pass: every declared text/background pair reaches 4.5:1 ---
for (const [name, { bg, fg }] of pairs) {
  if (!bg || !fg) continue;
  const hexes = [bg, fg].map((side) => {
    if (side.kind === 'literal') return side.hex;
    const raw = declaredValues.get(side.ref);
    if (raw === undefined) return null; // broken-ref already reported
    const hex = parseColorHex(raw);
    return hex ? hex.hex : null;
  });
  if (hexes.some((h) => h === null)) continue;
  const ratio = contrastRatio(hexes[1], hexes[0]); // (fg, bg)
  if (ratio < 4.5) {
    error('contrast', `components.${name}: textColor ${fg.label} on backgroundColor ${bg.label} is ${ratio.toFixed(2)}:1 — below the WCAG AA 4.5:1 floor`, `components.${name}`);
  }
}

// --- utilisation gate ---
if (briefIsMap) {
  for (const { field, sections: targets, hint } of BRIEF_FIELDS) {
    const value = brief[field];
    if (typeof value !== 'string' || value.trim() === '') continue; // brief-field already reported
    const wanted = `{brief.${field}}`;
    let landed = null;
    let onlyDefault = false;
    for (const section of sections) {
      if (!targets.includes(canonicalSection(section.heading) || '')) continue;
      for (const line of section.text.split('\n')) {
        if (!codeSpans(line).includes(wanted)) continue;
        if (/\(default/i.test(line)) {
          onlyDefault = true;
          continue;
        }
        landed = { section: canonicalSection(section.heading), line };
        break;
      }
      if (landed) break;
    }
    if (!landed) {
      const suffix = onlyDefault ? ' — its only landing line is marked as a default assumption' : '';
      error('utilisation', `brief.${field} has no landing field — expected ${hint} via a \`${wanted}\` reference${suffix}`, `brief.${field}`);
    } else if (field === 'success_criterion' && !/\d/.test(landed.line)) {
      error('utilisation', `brief.success_criterion lands in ${landed.section} on a line without a number — a success criterion must be measurable`, 'brief.success_criterion');
    }
  }
}

// --- section order, duplicates, unknown headings ---
const seenCanon = new Set();
const ordered = [];
for (const s of sections) {
  const canon = canonicalSection(s.heading);
  if (!canon) {
    info('unknown-section', `section "## ${s.heading}" is not a spec section — preserved, not parsed`);
    continue;
  }
  if (seenCanon.has(canon)) {
    error('duplicate-section', `duplicate section "## ${s.heading}" (the spec rejects duplicate headings)`);
  }
  seenCanon.add(canon);
  ordered.push(SECTIONS.findIndex((x) => x.canonical === canon));
}
if (ordered.length > 1 && ordered.some((v, i) => i > 0 && v < ordered[i - 1])) {
  warn('section-order', `sections are out of the canonical order: ${sections.map((s) => canonicalSection(s.heading) || s.heading).join(' → ')}`);
}

// --- DTCG validation (the authority; same approach as check-tokens.mjs) ---
if (Object.keys(dtcgTree).length > 1) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(JSON.parse(readFileSync(DTCG_SCHEMA, 'utf8')));
  if (!validate(dtcgTree)) {
    dtcgValid = false;
    for (const e of validate.errors) {
      const path = e.instancePath || '(root)';
      error('dtcg', `tokens do not validate against DTCG 2025.10: ${path} ${e.message}`, path);
    }
  }
}

// ---------------------------------------------------------------- finish ---

function finish() {
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warning').length;
  const infos = findings.length - errors - warnings;
  const report = {
    file,
    tokens: { declared: declared.size, referenced: usedRefs.size },
    findings,
    summary: { errors, warnings, infos },
    passed: errors === 0 && dtcgValid,
  };
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const f of findings) {
      const icon = f.severity === 'error' ? '✖' : f.severity === 'warning' ? '▲' : '·';
      console.error(`${icon} [${f.rule}] ${f.message}`);
    }
    if (errors === 0) {
      console.log(`✓ ${file}: ${report.tokens.declared} token(s) declared, ${report.tokens.referenced} reference(s), ${warnings} warning(s), ${infos} info note(s) — clean.`);
    }
  }
  process.exit(errors > 0 || !dtcgValid ? 1 : 0);
}

finish();

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}
function nearest(word, words) {
  return words.reduce((best, w) => (levenshtein(word, w) < levenshtein(word, best) ? w : best), words[0]);
}
