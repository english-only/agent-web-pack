#!/usr/bin/env node
// Validate every skill against the Agent Skills specification (agentskills.io).
// Uses the reference validator, which only ships as a Python package, so it lives in .venv.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const thirdParty = readFileSync('THIRD-PARTY.md', 'utf8');

const BIN = '.venv/bin/agentskills';
const ROOT = '.agents/skills';

if (!existsSync(BIN)) {
  console.error(`missing ${BIN}`);
  console.error('run: python3 -m venv .venv && .venv/bin/pip install skills-ref');
  process.exit(1);
}

const skills = readdirSync(ROOT).filter((name) => statSync(join(ROOT, name)).isDirectory());

if (skills.length === 0) {
  console.error(`no skills in ${ROOT}`);
  process.exit(1);
}

let failed = 0;

// A vendored skill must carry its own licence, or attribution is lost the moment it is copied.
for (const name of skills) {
  const file = join(ROOT, name, 'SKILL.md');
  const text = readFileSync(file, 'utf8');
  const front = text.split('---')[1] || '';
  const vendored = /upstream:/.test(front);
  if (!/^license:/m.test(front)) {
    failed++;
    console.error(`✖ ${name} — no license field in frontmatter`);
  }
  const hasNotice = ['LICENSE', 'LICENSE.md', 'LICENSE-NOTICE.md'].some((f) => existsSync(join(ROOT, name, f)));
  if (!hasNotice) {
    if (vendored) {
      failed++;
      console.error(`✖ ${name} — vendored skill has no LICENSE file`);
    }
  }
  if (vendored && !thirdParty.includes(name)) {
    failed++;
    console.error(`✖ ${name} — vendored skill is not recorded in THIRD-PARTY.md`);
  }
}

for (const name of skills) {
  const dir = join(ROOT, name);
  try {
    const out = execFileSync(BIN, ['validate', dir], { encoding: 'utf8' });
    console.log(`✓ ${name}${out.includes('Valid') ? '' : ` — ${out.trim()}`}`);
  } catch (err) {
    failed++;
    console.error(`✖ ${name}`);
    const text = (err.stdout || '') + (err.stderr || '');
    for (const line of text.split('\n').filter(Boolean)) console.error(`  ${line.trim()}`);
  }
}

if (failed) {
  console.error(`\n${failed} of ${skills.length} skill(s) failed the Agent Skills spec.`);
  process.exit(1);
}

console.log(`\n${skills.length} skill(s) valid.`);
