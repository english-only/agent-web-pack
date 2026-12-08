// One hash implementation, used by both the lock generator and the gate. Two copies of this
// algorithm drifting apart is how a lockfile starts lying (found in audit, 2026-12-09).
//
// Hash = sha256 over every payload file in the asset directory (everything except asset.json), in
// sorted relative-path order, hashing the forward-slashed relative path, a NUL separator, then the
// file bytes. This is the canonical form check-assets.mjs has always used; the lock generator now
// imports it instead of re-implementing it.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export function walkPayload(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkPayload(p, out);
    else out.push(p);
  }
  return out;
}

export function hashAssetDir(dir, { exclude = ['asset.json'] } = {}) {
  const files = walkPayload(dir)
    .filter((f) => !exclude.some((name) => f.endsWith(`/${name}`) || f === name))
    .sort();
  const h = createHash('sha256');
  for (const f of files) {
    h.update(relative(dir, f).split('\\').join('/'));
    h.update('\0');
    h.update(readFileSync(f));
  }
  return `sha256:${h.digest('hex')}`;
}
