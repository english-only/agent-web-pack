#!/usr/bin/env node
// The discovery gate (SPEC §5). Validates every questions/<domain>.json bank:
//
//   1. each question is valid against schemas/question.json (Ajv draft 2020-12);
//   2. the quality rules the schema cannot express:
//        - no yes/no interrogatives and no yes/no option tokens;
//        - four distinct options, and `default` present among them;
//        - no two questions sharing a topic within the same batch and domain;
//        - `sets` names a field that exists in the DESIGN.md template's brief block
//          (assets/manifest/design-md/template.md) — a question whose answer sets
//          nothing is a defect, not a nicety;
//        - at most ten questions per domain (the SPEC §5 ceiling);
//   3. the bank declares its domain, the filename matches it, every question
//      applies to it, ids are unique, and a shipped bank holds 6–10 questions.
//
// Usage:
//   node scripts/discover-lint.mjs              lint all questions/*.json
//   node scripts/discover-lint.mjs --file PATH  lint one bank (fixtures included)
//   node scripts/discover-lint.mjs --json       machine-readable output
//
// Exit 0 = clean; 1 = findings; 2 = usage error or crash (missing file, bad JSON).
// No new dependencies: Ajv 8, already present for check-tokens.mjs.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SCHEMA = join(ROOT, 'schemas/question.json');
const TEMPLATE = join(ROOT, 'assets/manifest/design-md/template.md');
const BANKS_DIR = join(ROOT, 'questions');
const DOMAINS = ['frontend', 'backend', 'security', 'ops', 'content', 'process', 'ai-ui'];
const CEILING = 10;
// The policy is "at least ten questions before any change" (owner, 2026-12-09). The gate enforces
// the floor as well as the ceiling, so a bank cannot quietly regress to six.
const FLOOR = 10;

const args = process.argv.slice(2);
const jsonOut = args.includes('--json');
const fileFlag = args.indexOf('--file');
const singleFile = fileFlag !== -1 ? args[fileFlag + 1] : null;

if (singleFile !== null && !existsSync(singleFile)) {
  if (jsonOut) console.log(JSON.stringify({ ok: false, crash: `file not found: ${singleFile}` }));
  else console.error(`✖ discover-lint: file not found: ${singleFile}`);
  process.exit(2);
}

// ------------------------------------------------------------- template ---

// The brief block of the DESIGN.md template is the set of fields a question's
// answer may write. Parsed, not hardcoded, so the template stays the owner.
function briefFieldsFromTemplate() {
  const text = readFileSync(TEMPLATE, 'utf8');
  const lines = text.split('\n');
  const fenceIdx = [];
  lines.forEach((l, i) => { if (l.trim() === '---') fenceIdx.push(i); });
  if (fenceIdx.length < 2) throw new Error('template.md has no YAML frontmatter');
  const fields = new Set();
  let inBrief = false;
  for (let i = fenceIdx[0] + 1; i < fenceIdx[1]; i++) {
    const line = lines[i];
    if (/^[A-Za-z]/.test(line)) { inBrief = line.startsWith('brief:'); continue; }
    if (!inBrief) continue;
    const m = line.match(/^ {2}([a-z][a-z_]*):/);
    if (m) fields.add(m[1]);
  }
  if (fields.size === 0) throw new Error('template.md brief block not found or empty');
  return fields;
}

// ------------------------------------------------------------ validation ---

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(JSON.parse(readFileSync(SCHEMA, 'utf8')));

// An interrogative that invites yes/no. Discovery questions start with a
// question word (what, who, which, how, when, where, why) or a phrase that
// names choices — never with a verb expecting a nod.
const YES_NO_START = /^(is|are|am|was|were|do|does|did|has|have|had|can|could|should|would|will|won't|wont|shall|may|might|must|need)\b/i;
const YES_NO_TOKEN = /^(yes|no|yeah|nope|yep|true|false)\.?$/i;

function lintBank(file, { enforceFilename }) {
  const findings = [];
  const label = enforceFilename ? `questions/${basename(file)}` : basename(file);
  const add = (rule, id, message) => findings.push({ rule, id, message });

  let bank;
  try {
    bank = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    add('json', null, `not valid JSON: ${err.message}`);
    return { file: label, domain: null, count: 0, findings };
  }

  const domain = typeof bank.domain === 'string' ? bank.domain : null;
  const questions = Array.isArray(bank.questions) ? bank.questions : null;

  if (!domain || !DOMAINS.includes(domain)) {
    add('bank-domain', null, `bank must declare "domain" as one of: ${DOMAINS.join(', ')}`);
  }
  if (!questions) {
    add('bank-questions', null, 'bank must have a "questions" array');
    return { file: label, domain, count: 0, findings };
  }

  if (enforceFilename && domain && !file.endsWith(`${domain}.json`)) {
    add('bank-domain', null, `file name does not match declared domain "${domain}"`);
  }

  const seenTopics = new Map(); // `${batch}:${topic}` -> question id
  const seenIds = new Set();

  for (const q of questions) {
    const id = q && typeof q.id === 'string' ? q.id : '(no id)';
    if (seenIds.has(id)) add('id-dup', id, `duplicate question id "${id}"`);
    seenIds.add(id);

    if (!validate(q)) {
      for (const err of validate.errors) {
        const at = err.instancePath ? err.instancePath.replace(/^\//, '') : id;
        add('schema', id, `${at} ${err.message}`);
      }
      continue; // further rules need a well-formed question
    }

    if (YES_NO_START.test(q.question)) {
      add('yes-no', id, `question reads as a yes/no interrogative: "${q.question}"`);
    }
    const ynOptions = q.options.filter((o) => YES_NO_TOKEN.test(o.trim()));
    if (ynOptions.length > 0) {
      add('yes-no', id, `options include a yes/no token: ${ynOptions.join(', ')}`);
    }

    const norm = q.options.map((o) => o.trim());
    const dupes = norm.filter((o, i) => norm.indexOf(o) !== i);
    if (dupes.length > 0) {
      add('options-distinct', id, `options are not distinct: "${dupes[0]}" appears twice`);
    }
    if (!q.options.includes(q.default)) {
      add('default-in-options', id, `default "${q.default}" is not one of the four options`);
    }

    const key = `${q.batch}:${q.topic}`;
    if (seenTopics.has(key)) {
      add('topic-dup', id,
        `topic "${q.topic}" appears twice in batch ${q.batch} (${seenTopics.get(key)} already asks it)`);
    } else {
      seenTopics.set(key, id);
    }

    if (!q.sets.startsWith('brief.') || !briefFields.has(q.sets.slice('brief.'.length))) {
      add('sets-field', id,
        `sets "${q.sets}" is not a field of the DESIGN.md template's brief block (${[...briefFields].map((f) => `brief.${f}`).join(', ')})`);
    }

    if (domain && !q.domains.includes(domain)) {
      add('domains-include', id, `question does not list its own domain "${domain}" in domains`);
    }
  }

  if (questions.length > CEILING) {
    add('ceiling', null, `${questions.length} questions exceeds the ceiling of ${CEILING} per domain (SPEC §5)`);
  }
  if (enforceFilename && questions.length < FLOOR) {
    add('bank-floor', null, `${questions.length} questions is below the bank floor of ${FLOOR}`);
  }

  return { file: label, domain, count: questions.length, findings };
}

let briefFields;
try {
  briefFields = briefFieldsFromTemplate();
} catch (err) {
  console.error(`✖ discover-lint: ${err.message}`);
  process.exit(2);
}

let results;
if (singleFile !== null) {
  results = [lintBank(singleFile, { enforceFilename: false })];
} else {
  results = readdirSync(BANKS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => lintBank(join(BANKS_DIR, f), { enforceFilename: true }));
}

const failed = results.some((r) => r.findings.length > 0);

if (jsonOut) {
  console.log(JSON.stringify({ ok: !failed, files: results }, null, 2));
} else {
  for (const r of results) {
    if (r.findings.length === 0) {
      console.log(`✓ ${r.file} — ${r.count} questions, domain ${r.domain}`);
      continue;
    }
    console.error(`✖ ${r.file} — ${r.findings.length} finding(s)`);
    for (const f of r.findings) {
      console.error(`  [${f.rule}] ${f.id ? `${f.id}: ` : ''}${f.message}`);
    }
  }
}

process.exit(failed ? 1 : 0);
