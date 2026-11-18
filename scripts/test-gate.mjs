#!/usr/bin/env node
// Negative-path tests for the gate's own checkers.
//
// The gate validates the pack's content; nothing validated the validators. A checker gutted to
// print ✓ unconditionally would pass `npm run verify` forever. This script builds scratch trees
// under /tmp/opencode with known faults and asserts that each checker exits 1 with the right
// failure message against them. Run via `npm run check:gatefail`.
//
// The checkers accept an optional root argument (default: this repo, behaviour unchanged)
// precisely so these faults can be built outside the pack.

import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const GATE = '/tmp/opencode/gate-fail';

function scratch(name, files) {
  const root = join(GATE, name);
  rmSync(root, { recursive: true, force: true });
  for (const [path, content] of Object.entries(files)) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  return root;
}

const skillFront = (name, description, extra = '') =>
  `---\nname: ${name}\ndescription: ${description}\n${extra}---\n# ${name}\n`;

const checks = [
  {
    checker: 'check-links.mjs',
    faults: ['a markdown file linking to docs/nowhere.md'],
    files: {
      'README.md': '# scratch\n\nA [missing file](docs/nowhere.md) link.\n',
    },
    expect: { exit: 1, messages: ['missing target', 'broken link(s)'] },
  },
  {
    checker: 'check-index.mjs',
    faults: ['the phrase "alpha one" claimed by two routes', 'a skill with no route'],
    files: {
      'index.json': JSON.stringify(
        {
          version: 1,
          routes: [
            {
              id: 'route-one',
              phrases: ['alpha one', 'alpha two', 'alpha three'],
              load: [{ type: 'skill', path: '.agents/skills/alpha/SKILL.md' }],
            },
            {
              id: 'route-two',
              phrases: ['alpha one', 'beta two', 'beta three'],
              load: [{ type: 'skill', path: '.agents/skills/alpha/SKILL.md' }],
            },
          ],
        },
        null,
        2,
      ) + '\n',
      'AGENTS.md': 'The scratch map. Skills: alpha, beta.\n\n### Not covered\n\n- nothing\n',
      'README.md': 'The scratch readme. Skills: alpha, beta.\n',
      '.agents/skills/alpha/SKILL.md': skillFront('alpha', 'A routed scratch skill.'),
      '.agents/skills/beta/SKILL.md': skillFront('beta', 'A scratch skill no route loads.'),
    },
    expect: { exit: 1, messages: ['appears in both', 'exists but no route loads it'] },
  },
  {
    checker: 'check-skills.mjs',
    faults: [
      'a skill with no license field in frontmatter',
      'a vendored skill with no LICENSE file and no THIRD-PARTY.md row',
    ],
    files: {
      'THIRD-PARTY.md': '# Third-party code\n\nNothing vendored in this scratch tree.\n',
      '.agents/skills/gamma/SKILL.md': skillFront('gamma', 'A scratch skill with no licence field.'),
      '.agents/skills/delta/SKILL.md': skillFront(
        'delta',
        'A vendored scratch skill.',
        'upstream: https://example.com/upstream\n',
      ),
    },
    expect: {
      exit: 1,
      messages: [
        'no license field in frontmatter',
        'vendored skill has no LICENSE file',
        'not recorded in THIRD-PARTY.md',
      ],
    },
  },
  {
    checker: 'check-tokens.mjs',
    faults: ['a token file that is not valid JSON', 'a token file the DTCG schema rejects'],
    files: {
      'tokens/bad.json': '{"nope":\n',
      'tokens/schemabad.json': '[]\n',
    },
    expect: { exit: 1, messages: ['not valid JSON', 'must be object'] },
  },
];

rmSync(GATE, { recursive: true, force: true });
mkdirSync(GATE, { recursive: true });

let failed = 0;

for (const check of checks) {
  const root = scratch(check.checker.replace(/\.mjs$/, ''), check.files);
  const proc = spawnSync(process.execPath, [join(REPO, 'scripts', check.checker), root], {
    cwd: REPO,
    encoding: 'utf8',
  });
  const output = (proc.stdout || '') + (proc.stderr || '');

  const problems = [];
  if (proc.error) {
    problems.push(`could not run: ${proc.error.message}`);
  } else if (proc.status !== check.expect.exit) {
    problems.push(`expected exit ${check.expect.exit}, got ${proc.status}`);
  }
  for (const message of check.expect.messages) {
    if (!output.includes(message)) problems.push(`output lacks "${message}"`);
  }

  if (problems.length) {
    failed++;
    console.error(`✖ ${check.checker}`);
    for (const problem of problems) console.error(`  ${problem}`);
    console.error('  --- checker output ---');
    for (const line of output.split('\n').filter(Boolean).slice(0, 15)) console.error(`  | ${line}`);
  } else {
    console.log(`✓ ${check.checker} exits ${check.expect.exit} on: ${check.faults.join('; ')}`);
  }
}

if (failed) {
  console.error(`\n${failed} of ${checks.length} checker(s) did not fail on their scratch faults.`);
  process.exit(1);
}

rmSync(GATE, { recursive: true, force: true });
console.log(`\nall ${checks.length} checker(s) fail loudly on known faults.`);
