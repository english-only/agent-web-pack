#!/usr/bin/env node
// The map and the index must not drift.
//
// Checks that every path in index.json exists, that every route carries a domain that exists as
// a DOMAINS/<domain>.md card, that every domain card is referenced by at least one route, that
// every skill is routed somewhere (a `route: pending` marker is a failure, not a tolerated
// note), that no phrase is claimed by two routes, and that AGENTS.md and README.md mention
// every skill the index offers.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Optional root argument: the tree to check (default: this repo, behaviour unchanged).
const ROOT = process.argv[2] || '.';
const index = JSON.parse(readFileSync(join(ROOT, 'index.json'), 'utf8'));
const map = readFileSync(join(ROOT, 'AGENTS.md'), 'utf8');

// The seven domains are fixed by SPEC §3. A route's domain must be one of them and must exist
// as a DOMAINS/<domain>.md card; hardcoding the list keeps a renamed card a loud failure.
const DOMAINS = ['frontend', 'backend', 'security', 'ops', 'content', 'process', 'ai-ui'];

// SPEC §13: the map must stay on one screen and a half — it is read on every single turn.
const MAP_MAX_LINES = 60;
const mapLines = map.split(/\r?\n/).length - (map.endsWith('\n') ? 1 : 0);
const problems = [];
if (mapLines > MAP_MAX_LINES) {
  problems.push(`AGENTS.md is ${mapLines} lines; the cap is ${MAP_MAX_LINES} because it is read on every turn`);
}
const seenPhrases = new Map();
const routed = new Set();
const referencedDomains = new Set();
let routeCount = 0;

for (const route of index.routes ?? []) {
  routeCount++;
  if (!route.id) problems.push('a route has no id');
  if (!route.load?.length) problems.push(`${route.id}: no load paths`);

  if (!route.domain) {
    problems.push(`${route.id}: no domain — every route resolves phrase → domain card → route`);
  } else {
    if (!DOMAINS.includes(route.domain)) {
      problems.push(`${route.id}: domain "${route.domain}" is not one of ${DOMAINS.join(', ')}`);
    } else if (!existsSync(join(ROOT, 'DOMAINS', `${route.domain}.md`))) {
      problems.push(`${route.id}: domain "${route.domain}" has no DOMAINS/${route.domain}.md card`);
    } else {
      referencedDomains.add(route.domain);
    }
  }

  const phrases = route.phrases ?? [];
  if (phrases.length < 3) problems.push(`${route.id}: fewer than 3 phrases, it will not match`);

  for (const phrase of phrases) {
    const key = phrase.trim().toLowerCase();
    if (seenPhrases.has(key)) {
      problems.push(`phrase "${phrase}" appears in both ${seenPhrases.get(key)} and ${route.id}`);
    } else {
      seenPhrases.set(key, route.id);
    }
  }

  for (const entry of route.load ?? []) {
    if (!existsSync(join(ROOT, entry.path))) {
      problems.push(`${route.id}: missing ${entry.path}`);
      continue;
    }
    if (entry.type === 'skill') routed.add(join(entry.path, '..'));
  }
}

// Every domain card must be reachable from at least one route, or a whole tier-1 file is dead.
// A card may carry `reserved: true` in its frontmatter when its routes land in a later phase: the
// gate then prints it as reserved instead of failing, so the state is visible rather than silent.
const reserved = [];
for (const domain of DOMAINS) {
  if (referencedDomains.has(domain)) continue;
  const card = join(ROOT, 'DOMAINS', `${domain}.md`);
  const text = existsSync(card) ? readFileSync(card, 'utf8') : '';
  if (text.includes('reserved:') && /^reserved:\s*true/m.test(text)) reserved.push(domain);
  else problems.push(`domain "${domain}" has a DOMAINS/${domain}.md card but no route resolves to it (add a route, or mark the card reserved: true)`);
}
if (reserved.length) console.log(`  reserved domain card(s), no route yet: ${reserved.join(', ')}`);

const skillsRoot = join(ROOT, '.agents/skills');
const skillDirs = readdirSync(skillsRoot).filter((n) => statSync(join(skillsRoot, n)).isDirectory());

// Frontmatter of a skill, or '' when there is none: the block between the two `---` lines.
function skillFrontmatter(dir) {
  try {
    const lines = readFileSync(join(skillsRoot, dir, 'SKILL.md'), 'utf8').split(/\r?\n/);
    if (lines[0] !== '---') return '';
    const end = lines.indexOf('---', 1);
    return end === -1 ? '' : lines.slice(1, end).join('\n');
  } catch {
    return '';
  }
}

const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
for (const dir of skillDirs) {
  // A skill between being written and being routed used to mark itself `route: pending`; that
  // state is a defect the routing task closes, so the marker now fails the check instead of
  // being tolerated. Remove the marker and add the route and the map entry.
  if (/^\s*route:\s*pending\s*$/m.test(skillFrontmatter(dir))) {
    problems.push(`skill "${dir}" is marked route: pending — every skill must be routed; remove the marker and add its route`);
  }
  if (!routed.has(join('.agents/skills', dir))) {
    problems.push(`skill "${dir}" exists but no route loads it`);
  }
  if (!map.includes(dir)) {
    problems.push(`skill "${dir}" is routed but AGENTS.md never mentions it`);
  }
  if (!readme.includes(dir)) {
    problems.push(`skill "${dir}" is routed but README never mentions it`);
  }
}

const notCoveredSection = map.split('### Not covered')[1] || '';

for (const entry of index.notCovered ?? []) {
  const key = entry.split(' ')[0].toLowerCase();
  if (!notCoveredSection.toLowerCase().includes(key)) {
    problems.push(`"${entry}" is listed as uncovered but the map's Not covered section does not say so`);
  }
  // If it's named as uncovered, no route may claim it.
  for (const route of index.routes ?? []) {
    if (route.id.includes(key) || (route.phrases ?? []).some((p) => p.toLowerCase().includes(key))) {
      problems.push(`"${entry}" is listed as uncovered but route "${route.id}" matches it`);
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error(`✖ ${p}`);
  console.error(`\n${problems.length} index problem(s).`);
  process.exit(1);
}

console.log(`✓ map: AGENTS.md ${mapLines} lines (cap ${MAP_MAX_LINES})`);
console.log(`✓ index.json: ${routeCount} routes, ${seenPhrases.size} phrases, ${skillDirs.length} skills all routed, ${referencedDomains.size} of ${DOMAINS.length} domains referenced.`);
