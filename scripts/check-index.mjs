#!/usr/bin/env node
// The map and the index must not drift.
//
// Checks that every path in index.json exists, that every skill is routed somewhere, that no
// phrase is claimed by two routes, and that AGENTS.md mentions every skill the index offers.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Optional root argument: the tree to check (default: this repo, behaviour unchanged).
const ROOT = process.argv[2] || '.';
const index = JSON.parse(readFileSync(join(ROOT, 'index.json'), 'utf8'));
const map = readFileSync(join(ROOT, 'AGENTS.md'), 'utf8');

const problems = [];
const seenPhrases = new Map();
const routed = new Set();
let routeCount = 0;

for (const route of index.routes ?? []) {
  routeCount++;
  if (!route.id) problems.push('a route has no id');
  if (!route.load?.length) problems.push(`${route.id}: no load paths`);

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

const pendingRouting = [];
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
for (const dir of skillDirs) {
  // A skill between being written and being routed marks itself in its own frontmatter with
  // `route: pending`. The marker is per-file and is removed when the routing task adds the
  // route and the map entry — a recorded state, not a blanket exemption. Every other unrouted
  // skill still fails here.
  if (/^\s*route:\s*pending\s*$/m.test(skillFrontmatter(dir))) {
    pendingRouting.push(dir);
    continue;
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

const pendingNote = pendingRouting.length ? ` (+${pendingRouting.length} pending routing: ${pendingRouting.join(', ')})` : '';

if (problems.length) {
  for (const p of problems) console.error(`✖ ${p}`);
  console.error(`\n${problems.length} index problem(s).`);
  process.exit(1);
}

console.log(`✓ index.json: ${routeCount} routes, ${seenPhrases.size} phrases, ${skillDirs.length - pendingRouting.length} skills all routed.${pendingNote}`);
