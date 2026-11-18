#!/usr/bin/env node
// Validate DTCG token files against the official 2025.10 JSON Schema.
//
// Terrazzo's `check` was tried first and passes invalid files — it is a linter and a
// builder, not a spec validator. The schema is the authority, so the schema is what runs.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

// Optional root argument: the tree whose tokens/ are validated (default: this repo, behaviour
// unchanged). The schema stays the repo's own — it is the validator's asset, not tree data.
const ROOT = process.argv[2] || '.';
const SCHEMA = 'schemas/dtcg-2025.10.schema.json';
const TOKENS = join(ROOT, 'tokens');

// The DTCG schema is draft-07 and uses no remote refs, so it compiles offline.
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

const schema = JSON.parse(readFileSync(SCHEMA, 'utf8'));
const validate = ajv.compile(schema);

function jsonFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...jsonFiles(path));
    else if (name.endsWith('.json')) out.push(path);
  }
  return out;
}

let files = [];
try {
  files = jsonFiles(TOKENS);
} catch {
  console.error(`No ${TOKENS}/ directory. Nothing to validate.`);
  process.exit(1);
}

if (files.length === 0) {
  console.error(`No token files in ${TOKENS}/.`);
  process.exit(1);
}

let failed = 0;

for (const file of files) {
  const label = relative(process.cwd(), file);
  let doc;
  try {
    doc = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`✖ ${label}\n  not valid JSON: ${err.message}`);
    failed++;
    continue;
  }

  if (validate(doc)) {
    console.log(`✓ ${label}`);
    continue;
  }

  failed++;
  console.error(`✖ ${label}`);
  for (const e of validate.errors) {
    const path = e.instancePath || '(root)';
    console.error(`  ${path} ${e.message}`);
    if (e.params && Object.keys(e.params).length) {
      console.error(`    ${JSON.stringify(e.params)}`);
    }
  }
}

if (failed) {
  console.error(`\n${failed} of ${files.length} token file(s) failed DTCG 2025.10 validation.`);
  process.exit(1);
}

console.log(`\n${files.length} token file(s) valid against DTCG 2025.10.`);
