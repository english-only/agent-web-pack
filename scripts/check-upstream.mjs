#!/usr/bin/env node
// Has anything upstream moved since we pinned it?
//
// `THIRD-PARTY.md` pins a commit for every borrowed asset. Nothing noticed when those commits
// age, which is how a pack ends up teaching last year's rules with no signal. This asks GitHub
// how far behind each pin is. It is informational on purpose: the gate must not depend on a
// network call, so `check:drift` is run by a person, weekly or before a release.
//
//   node scripts/check-upstream.mjs            # report
//   node scripts/check-upstream.mjs --strict   # exit 1 if anything moved
//
// Set GITHUB_TOKEN (or GH_TOKEN) to avoid the unauthenticated rate limit.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TABLE = join(HERE, '..', 'THIRD-PARTY.md');
const strict = process.argv.includes('--strict');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

const text = readFileSync(TABLE, 'utf8');
const rows = text
  .split('\n')
  .filter((line) => line.startsWith('|') && line.includes('http'))
  .map((line) => line.split('|').map((cell) => cell.trim()));

// Rows 15–17 of the Addy Osmani block say "same repo" / "same commit"; the table is read in
// order, so a blank upstream or pin inherits the previous one.
// The schema is fetched from designtokens.org but generated in this repository, so its input
// commit can still be compared against upstream's head.
const KNOWN_REPOS = {
  'https://www.designtokens.org/schemas/2025.10/format.json': 'design-tokens/community-group',
};

const pins = new Map();
const untracked = [];
let lastRepo = null;
let lastPin = null;

for (const cells of rows) {
  const [, , upstream, , pinned, local] = cells;
  if (!upstream || !pinned) continue;

  const repoMatch = upstream.match(/github\.com\/([^/\s]+)\/([^/\s)]+)/);
  const pinMatch = pinned.match(/`([0-9a-f]{7,40})`/);

  // "same repo" / "same commit" inherit the row above. A different, non-GitHub upstream is its
  // own asset with no GitHub pin to compare (the DTCG schema is pinned by hash instead).
  const inheritsRepo = !repoMatch && !/^https?:/.test(upstream);
  const inheritsPin = !pinMatch;

  const known = KNOWN_REPOS[upstream];
  if (!repoMatch && /^https?:/.test(upstream) && !known) {
    untracked.push(`${cells[1]} — ${upstream} (not a GitHub repository; pinned by hash)`);
    continue;
  }

  const repo = repoMatch
    ? `${repoMatch[1]}/${repoMatch[2]}`
    : known || (inheritsRepo ? lastRepo : null);
  const pin = pinMatch ? pinMatch[1] : inheritsPin ? lastPin : null;
  if (!repo || !pin) continue;
  lastRepo = repo;
  lastPin = pin;

  if (!pins.has(repo)) pins.set(repo, new Map());
  const byPin = pins.get(repo);
  if (!byPin.has(pin)) byPin.set(pin, []);
  byPin.get(pin).push(local);
}

const headers = { accept: 'application/vnd.github+json', 'user-agent': 'agent-web-pack' };
if (token) headers.authorization = `Bearer ${token}`;

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (res.status === 404) return { missing: true };
  if (res.status === 403 || res.status === 429) {
    const reset = res.headers.get('x-ratelimit-reset');
    throw new Error(
      `rate limited by GitHub${reset ? ` until ${new Date(Number(reset) * 1000).toISOString()}` : ''}` +
        ' — set GITHUB_TOKEN to raise the limit',
    );
  }
  if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`);
  return res.json();
}

let behind = 0;
let checked = 0;
const failures = [];

for (const [repo, byPin] of pins) {
  for (const [pin, locals] of byPin) {
    try {
      const head = await api(`/repos/${repo}/commits?per_page=1`);
      if (head.missing) {
        console.log(`? ${repo} — repository not found (moved, renamed or private)`);
        continue;
      }
      const headSha = head[0].sha;
      const headDate = head[0].commit.committer.date.slice(0, 10);
      checked++;

      if (headSha.startsWith(pin) || pin.startsWith(headSha)) {
        console.log(`= ${repo} @ ${pin.slice(0, 7)} — current`);
        continue;
      }

      const cmp = await api(`/repos/${repo}/compare/${pin}...${headSha}`);
      const gap = cmp.missing ? '?' : cmp.ahead_by;
      const where = locals.filter(Boolean).join(', ');
      if (cmp.ahead_by > 0) {
        behind++;
        console.log(`↑ ${repo} @ ${pin.slice(0, 7)} — ${gap} commit(s) behind head ${headSha.slice(0, 7)} (${headDate})`);
        if (where) console.log(`     used by: ${where}`);
      } else {
        console.log(`~ ${repo} @ ${pin.slice(0, 7)} — diverged from head ${headSha.slice(0, 7)} (${headDate})`);
      }
    } catch (err) {
      failures.push(`${repo}: ${err.message}`);
    }
  }
}

for (const note of untracked) console.log(`· ${note}`);
console.log(
  `\n${checked} pin(s) checked, ${behind} behind upstream` +
    (failures.length ? `, ${failures.length} could not be checked` : '') +
    '.',
);
for (const f of failures) console.error(`✖ ${f}`);
console.log('Drift is information, not a failure. Updating a pin is the procedure in THIRD-PARTY.md.');

if (strict && (behind || failures.length)) process.exit(1);
