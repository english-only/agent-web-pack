#!/usr/bin/env node
// The asset gate. Validates the contract that v2 is built on:
//
//   1. every assets/**/asset.json is valid against schemas/asset.schema.json;
//   2. a non-MIT/CC0-1.0 licence ships a non-empty notice file, every declared
//      file exists, every required asset id exists, and the declared hash and
//      cost match what is actually on disk (value per byte, enforced);
//   3. assets.lock.json has exactly one matching entry per asset
//      (id -> {hash, licence}) and no orphan entries;
//   4. every DOMAINS/<name>.md frontmatter is valid against
//      schemas/domain.schema.json, its assets[] exist, and the sum of their
//      declared cost fits inside the domain's budgetBytes.
//
// No new dependencies: Ajv 8 (already present for check-tokens.mjs) compiles
// draft 2020-12 through its dist/2020 entry point.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ASSET_SCHEMA = join(ROOT, 'schemas/asset.schema.json');
const DOMAIN_SCHEMA = join(ROOT, 'schemas/domain.schema.json');
const LOCKFILE = join(ROOT, 'assets.lock.json');
const DOMAINS = join(ROOT, 'DOMAINS');

let failed = 0;

function fail(label, message) {
  failed++;
  console.error(`✖ ${label}`);
  console.error(`  ${message}`);
}

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

// sha256 over the asset's payload: every file in the directory except
// asset.json, in sorted relative-path order, path and bytes both hashed. This
// is the hash recorded in asset.json and in assets.lock.json, so a silent edit
// to an asset fails the gate until the lock is regenerated.
function payloadHash(dir) {
  const files = walk(dir).filter((f) => basename(f) !== 'asset.json').sort();
  const h = createHash('sha256');
  for (const f of files) {
    h.update(relative(dir, f).split('\\').join('/'));
    h.update('\0');
    h.update(readFileSync(f));
  }
  return `sha256:${h.digest('hex')}`;
}

function payloadBytes(dir) {
  return walk(dir)
    .filter((f) => basename(f) !== 'asset.json')
    .reduce((n, f) => n + statSync(f).size, 0);
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validateAsset = ajv.compile(JSON.parse(readFileSync(ASSET_SCHEMA, 'utf8')));
const validateDomain = ajv.compile(JSON.parse(readFileSync(DOMAIN_SCHEMA, 'utf8')));

function schemaErrors(errors) {
  return errors.map((e) => `${e.instancePath || '(root)'} ${e.message}`).join('; ');
}

// ---------------------------------------------------------------- assets ---

const assetPaths = walk(join(ROOT, 'assets')).filter((f) => basename(f) === 'asset.json');

if (assetPaths.length === 0) {
  console.error('No asset.json found under assets/. The asset gate has nothing to check.');
  process.exit(1);
}

const assets = new Map(); // id -> { dir, doc }

for (const file of assetPaths.sort()) {
  const label = relative(ROOT, file);
  let doc;
  try {
    doc = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    fail(label, `not valid JSON: ${err.message}`);
    continue;
  }

  if (!validateAsset(doc)) {
    fail(label, `asset.json fails schemas/asset.schema.json: ${schemaErrors(validateAsset.errors)}`);
    continue;
  }

  const dir = dirname(file);
  const id = doc.id;

  // The directory must agree with the id: assets/<type>/<slug>/
  if (relative(ROOT, dir).split(/[\\/]/).slice(1).join('/') !== id) {
    fail(label, `id "${id}" does not match its directory ${relative(ROOT, dir)}`);
    continue;
  }

  // Notice: required for anything the repository cannot claim as plain MIT/CC0.
  const noticeExempt = doc.licence === 'MIT' || doc.licence === 'CC0-1.0';
  if (!noticeExempt) {
    if (!doc.notice) {
      fail(label, `licence ${doc.licence} requires a "notice" file in asset.json`);
      continue;
    }
    const noticePath = join(dir, doc.notice);
    if (!statSync(noticePath, { throwIfNoEntry: false })?.isFile()) {
      fail(label, `notice file ${doc.notice} is missing from the asset directory`);
      continue;
    }
    if (statSync(noticePath).size === 0) {
      fail(label, `notice file ${doc.notice} is empty`);
      continue;
    }
  }

  // Declared files must exist.
  for (const f of doc.files || []) {
    if (!statSync(join(dir, f), { throwIfNoEntry: false })?.isFile()) {
      fail(label, `declared file ${f} is missing`);
    }
  }

  // Requires: referenced asset ids must exist on disk.
  for (const req of doc.requires || []) {
    if (!statSync(join(ROOT, 'assets', req, 'asset.json'), { throwIfNoEntry: false })?.isFile()) {
      fail(label, `requires missing asset "${req}"`);
    }
  }

  // Hash and cost are recomputed, not trusted (value per byte is a gate, not prose).
  const measuredHash = payloadHash(dir);
  if (doc.hash && doc.hash !== measuredHash) {
    fail(label, `declared hash ${doc.hash} does not match the payload (${measuredHash})`);
  }
  const measuredCost = payloadBytes(dir);
  if (doc.cost !== measuredCost) {
    fail(label, `declared cost ${doc.cost} does not match the payload size (${measuredCost} bytes)`);
  }

  if (assets.has(id)) fail(label, `duplicate asset id "${id}"`);
  assets.set(id, { dir, doc, hash: measuredHash, cost: measuredCost });
  console.log(`✓ ${label} (${id}, ${measuredCost} B, ${doc.licence})`);
}

// ------------------------------------------------------------ lockfile ---

let lock;
try {
  lock = JSON.parse(readFileSync(LOCKFILE, 'utf8'));
} catch (err) {
  fail(relative(ROOT, LOCKFILE), `missing or unreadable: ${err.message}`);
}

if (lock) {
  const lockEntries = lock.assets || {};
  for (const [id, entry] of Object.entries(lockEntries)) {
    const asset = assets.get(id);
    if (!asset) {
      fail(relative(ROOT, LOCKFILE), `entry "${id}" points at an asset that does not exist`);
      continue;
    }
    if (!entry || typeof entry.hash !== 'string' || typeof entry.licence !== 'string') {
      fail(relative(ROOT, LOCKFILE), `entry "${id}" needs both hash and licence`);
      continue;
    }
    if (entry.hash !== asset.hash) {
      fail(relative(ROOT, LOCKFILE), `entry "${id}" hash ${entry.hash} is stale (payload is ${asset.hash})`);
    }
    if (entry.licence !== asset.doc.licence) {
      fail(relative(ROOT, LOCKFILE), `entry "${id}" licence "${entry.licence}" does not match asset.json ("${asset.doc.licence}")`);
    }
  }
  for (const id of assets.keys()) {
    if (!(id in lockEntries)) {
      fail(id, `asset has no assets.lock.json entry (run: regenerate the lock)`);
    }
  }
  console.log(`✓ ${relative(ROOT, LOCKFILE)} (${Object.keys(lockEntries).length} entries)`);
}

// ------------------------------------------------------------- domains ---

function parseFrontmatter(text, file) {
  const lines = text.split('\n');
  if (lines[0]?.trim() !== '---') throw new Error('frontmatter must start with ---');
  const end = lines.indexOf('---', 1);
  if (end === -1) throw new Error('frontmatter is not closed with ---');
  const doc = {};
  let key = null;
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue;
    const list = line.match(/^\s*-\s+(.*)$/);
    if (list && key) {
      (doc[key] ||= []).push(list[1].trim());
      continue;
    }
    const m = line.match(/^([a-zA-Z][a-zA-Z]*):\s*(.*)$/);
    if (!m) throw new Error(`unparsable frontmatter line: ${JSON.stringify(line)}`);
    key = m[1];
    const value = m[2].trim();
    if (value === '') continue; // block list follows
    doc[key] = /^\[.*\]$/.test(value)
      ? value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean)
      : /^\d+$/.test(value)
        ? Number(value)
        : value === 'true'
          ? true
          : value === 'false'
            ? false
            : value;
  }
  return { doc, body: lines.slice(end + 1).join('\n'), file };
}

const domainFiles = readdirSync(DOMAINS).filter((f) => f.endsWith('.md'));
if (domainFiles.length === 0) {
  console.error(`No domain cards in ${relative(ROOT, DOMAINS)}/. Nothing to check.`);
  process.exit(1);
}

for (const name of domainFiles) {
  const file = join(DOMAINS, name);
  const label = relative(ROOT, file);
  let parsed;
  try {
    parsed = parseFrontmatter(readFileSync(file, 'utf8'), file);
  } catch (err) {
    fail(label, err.message);
    continue;
  }

  if (!validateDomain(parsed.doc)) {
    fail(label, `frontmatter fails schemas/domain.schema.json: ${schemaErrors(validateDomain.errors)}`);
    continue;
  }

  const bodyLines = parsed.body.replace(/\s+$/, '').split('\n').length;
  if (bodyLines > 80) {
    fail(label, `card body is ${bodyLines} lines; the cap is 80 (SPEC §3)`);
  }

  const total = parsed.doc.assets.reduce((n, id) => {
    const asset = assets.get(id);
    if (!asset) {
      fail(label, `asset "${id}" does not exist on disk`);
      return n;
    }
    return n + asset.cost;
  }, 0);

  const used = parsed.doc.assets.filter((id) => assets.has(id)).length;
  if (total > parsed.doc.budgetBytes) {
    fail(label, `asset set costs ${total} bytes over the ${parsed.doc.budgetBytes}-byte budget`);
  } else {
    console.log(`✓ ${label} (${used} asset(s), ${total}/${parsed.doc.budgetBytes} B)`);
  }
}

// --------------------------------------------------------------- result ---

if (failed) {
  console.error(`\n${failed} asset-contract failure(s).`);
  process.exit(1);
}

console.log(`\n${assets.size} asset(s), ${domainFiles.length} domain card(s): contract and budgets hold.`);
