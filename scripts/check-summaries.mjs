#!/usr/bin/env node
// Progressive disclosure: every skill carries a short `summary.txt` so an agent can load the
// summary first and fetch the full body on demand. Summaries are kept short (<=200 chars) so a
// route's summaries fit well under the context budget while the full bodies (10-15 KB each) are
// only loaded when the skill is actually relevant.
//
// Usage: node scripts/check-summaries.mjs [root] [--max=N]
// Defaults: root = this repo, max = 200 chars.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.argv[2] || '.';
const MAX = Number(process.argv.find((a) => a.startsWith('--max='))?.split('=')[1] ?? 200);
const SKILLS_ROOT = join(ROOT, '.agents/skills');

const problems = [];

const skillDirs = readdirSync(SKILLS_ROOT).filter((n) =>
  statSync(join(SKILLS_ROOT, n)).isDirectory(),
);

for (const dir of skillDirs) {
  const summaryPath = join(SKILLS_ROOT, dir, 'summary.txt');
  if (!existsSync(summaryPath)) {
    problems.push(`${dir}: missing summary.txt`);
    continue;
  }
  const summary = readFileSync(summaryPath, 'utf8').trim();
  if (!summary) {
    problems.push(`${dir}: summary.txt is empty`);
    continue;
  }
  if (summary.length > MAX) {
    problems.push(`${dir}: summary is ${summary.length} chars (max ${MAX})`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(`✖ ${p}`);
  console.error(`\n${problems.length} summary problem(s).`);
  process.exit(1);
}

console.log(`✓ summaries: ${skillDirs.length} skills all have summaries under ${MAX} chars.`);
