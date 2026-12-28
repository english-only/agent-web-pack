#!/usr/bin/env node
// Regenerate assets.lock.json from what is on disk.
//
// The audit found there was no generator: the hash algorithm existed only inside check-assets.mjs,
// so a hand-regenerated lock risked a different canonicalisation. One implementation, imported by
// both, removes that risk.
//
//   node scripts/lock-assets.mjs           # rewrite assets.lock.json
//   node scripts/lock-assets.mjs --check   # exit 1 if the lock is stale, write nothing
//
// Hash = sha256 over every payload file in assets/<type>/<id>/ (everything except asset.json),
// in sorted path order, hashing the relative path bytes and the file bytes.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { hashAssetDir } from './lib/asset-hash.mjs';

const ASSETS = 'assets';
const LOCK = 'assets.lock.json';
const checkOnly = process.argv.includes('--check');

const hashAsset = (dir) => hashAssetDir(dir);

if (!existsSync(ASSETS)) {
  console.error('no assets/ directory');
  process.exit(2);
}

const lock = { lockfileVersion: 1, assets: {} };
for (const type of readdirSync(ASSETS).sort()) {
  const typeDir = join(ASSETS, type);
  if (!statSync(typeDir).isDirectory()) continue;
  for (const id of readdirSync(typeDir).sort()) {
    const dir = join(typeDir, id);
    if (!statSync(dir).isDirectory()) continue;
    const manifest = join(dir, 'asset.json');
    if (!existsSync(manifest)) continue;
    const meta = JSON.parse(readFileSync(manifest, 'utf8'));
    lock.assets[`${type}/${id}`] = { hash: hashAsset(dir), licence: meta.licence };
  }
}

const rendered = JSON.stringify(lock, null, 2) + '\n';
const current = existsSync(LOCK) ? readFileSync(LOCK, 'utf8') : '';
const same = current === rendered;

if (checkOnly) {
  if (same) {
    console.log(`✓ assets.lock.json matches ${Object.keys(lock.assets).length} asset(s).`);
    process.exit(0);
  }
  console.error('✖ assets.lock.json is stale — run `node scripts/lock-assets.mjs`');
  process.exit(1);
}

if (!same) {
  writeFileSync(LOCK, rendered);
  console.log(`wrote ${LOCK}: ${Object.keys(lock.assets).length} asset(s).`);
} else {
  console.log(`${LOCK} already current: ${Object.keys(lock.assets).length} asset(s).`);
}
