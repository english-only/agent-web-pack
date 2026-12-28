#!/usr/bin/env node
// The task-type gate (SPEC §7). The eight task types must be declared once, in data,
// and described once, in prose — and the two must not drift:
//
//   1. every entry in standards/task-types.json validates against
//      schemas/task-type.schema.json (Ajv draft 2020-12, as in check-assets.mjs);
//   2. all eight type ids are present exactly once, every category id (mandatory
//      and optional) is from the fixed ten, and most_missed carries 2–3 entries;
//   3. standards/task-types.md mentions every type id (prose ↔ data drift fails);
//   4. cross-check: every category used as mandatory somewhere is a term in
//      standards/task-types.md.
//
// Exit 0 clean, 1 findings, 2 usage. --json emits the findings as JSON.

import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SCHEMA = join(ROOT, 'schemas/task-type.schema.json');
const DATA = join(ROOT, 'standards/task-types.json');
const PROSE = join(ROOT, 'standards/task-types.md');

const TYPE_IDS = [
  'marketing', 'portfolio', 'docs', 'ecommerce',
  'webapp', 'blog', 'local-business', 'event',
];
const CATEGORY_IDS = ['art', 'layout', 'type', 'motion', 'a11y', 'perf', 'seo', 'security', 'trust', 'code'];

// ------------------------------------------------------------ arguments ---

const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
if (args.some((a) => a !== '--json')) {
  console.error(`Usage: node scripts/check-task-types.mjs [--json]`);
  process.exit(2);
}

// --------------------------------------------------------------- checks ---

const findings = [];
const fail = (label, message) => findings.push(`${label}: ${message}`);
const label = (p) => relative(ROOT, p);

let doc;
try {
  doc = JSON.parse(readFileSync(DATA, 'utf8'));
} catch (err) {
  fail(label(DATA), `missing or not valid JSON: ${err.message}`);
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(JSON.parse(readFileSync(SCHEMA, 'utf8')));
const schemaErrors = (errors) => errors.map((e) => `${e.instancePath || '(root)'} ${e.message}`).join('; ');

const seen = new Map(); // type id -> line of first appearance
const mandatoryCategories = new Set();

if (Array.isArray(doc)) {
  doc.forEach((entry, i) => {
    const id = entry && typeof entry === 'object' ? entry.id : undefined;
    const who = `${label(DATA)}[${i}] (${id ?? 'no id'})`;

    if (!validate(entry)) {
      fail(who, `fails schemas/task-type.schema.json: ${schemaErrors(validate.errors)}`);
    }

    // Explicit assertions, redundant with the schema on purpose: the messages
    // say what is wrong in the pack's terms, not Ajv's.
    if (!TYPE_IDS.includes(id)) {
      fail(who, `id must be one of ${TYPE_IDS.join(', ')}`);
    } else if (seen.has(id)) {
      fail(who, `type id "${id}" appears twice (first at index ${seen.get(id)})`);
    } else {
      seen.set(id, i);
    }

    for (const key of ['mandatory', 'optional']) {
      const list = entry?.[key];
      if (!Array.isArray(list)) continue; // the schema already reported this
      for (const c of list) {
        if (!CATEGORY_IDS.includes(c)) {
          fail(who, `category "${c}" in ${key} is not one of ${CATEGORY_IDS.join(', ')}`);
        }
      }
    }

    const missed = entry?.most_missed;
    if (Array.isArray(missed) && (missed.length < 2 || missed.length > 3)) {
      fail(who, `most_missed must have 2–3 entries, has ${missed.length}`);
    }

    for (const c of entry?.mandatory ?? []) mandatoryCategories.add(c);
  });

  for (const id of TYPE_IDS) {
    if (!seen.has(id)) fail(label(DATA), `type id "${id}" is missing — all eight must be declared`);
  }
} else if (doc !== undefined) {
  fail(label(DATA), 'must be an array of eight task-type objects');
}

// -------------------------------------------------- prose ↔ data checks ---

let prose;
try {
  prose = readFileSync(PROSE, 'utf8');
} catch (err) {
  fail(label(PROSE), `missing or unreadable: ${err.message}`);
}

if (prose !== undefined) {
  const lower = prose.toLowerCase();
  for (const id of TYPE_IDS) {
    if (!lower.includes(id)) {
      fail(label(PROSE), `does not mention type id "${id}" — prose and data have drifted`);
    }
  }
  // Word-boundary match: "art" must appear as a term ("art", "art direction"), not
  // merely as a substring of another word.
  for (const c of mandatoryCategories) {
    const re = new RegExp(`\\b${c}\\b`, 'i');
    if (!re.test(prose)) {
      fail(label(PROSE), `mandatory category "${c}" never appears as a term in the prose`);
    }
  }
}

// --------------------------------------------------------------- result ---

if (jsonMode) {
  console.log(JSON.stringify({ ok: findings.length === 0, findings }, null, 2));
} else if (findings.length) {
  for (const f of findings) console.error(`✖ ${f}`);
  console.error(`\n${findings.length} task-type failure(s).`);
} else {
  const declared = Array.isArray(doc) ? doc.length : 0;
  console.log(
    `✓ ${label(DATA)}: ${declared} task type(s), ${TYPE_IDS.length} ids, ` +
    `${mandatoryCategories.size} mandatory category id(s), prose in sync.`,
  );
}

process.exit(findings.length ? 1 : 0);
