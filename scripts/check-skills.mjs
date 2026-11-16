#!/usr/bin/env node
// Validate every skill against the Agent Skills specification (agentskills.io).
// Uses the reference validator, which only ships as a Python package, so it lives in .venv.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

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
