#!/usr/bin/env node
// Negative-path tests for the gate's own checkers and instruments.
//
// The gate validates the pack's content; nothing validated the validators. A checker gutted to
// print ✓ unconditionally would pass `npm run verify` forever. This script builds scratch trees
// under /tmp/opencode with known faults and asserts that each checker exits 1 with the right
// failure message against them. Run via `npm run check:gatefail`.
//
// The checkers accept an optional root argument (default: this repo, behaviour unchanged)
// precisely so these faults can be built outside the pack.
//
// The two browser instruments get the same treatment, because a verdict that cannot fail is
// not a verdict:
// - perf.mjs must refuse to run when its budgets are missing, and must exit 1 on a page that
//   genuinely breaches one;
// - measure.mjs must not print a second verdict for a fault it already reported.

import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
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
      // The tree is otherwise well-formed against the standard's own checks (version, trigger,
      // path references) so the licence faults stay the only signals.
      'rulesets/thresholds.json': JSON.stringify({ version: 1, skills: { descriptionMaxChars: 1024 } }, null, 2) + '\n',
      '.agents/skills/gamma/SKILL.md': skillFront(
        'gamma',
        'Use when a scratch skill needs a licence fault.',
        'metadata:\n  version: "1.0.0"\n',
      ),
      '.agents/skills/delta/SKILL.md': skillFront(
        'delta',
        'Use when a vendored scratch skill needs a THIRD-PARTY fault.',
        'license: MIT\nmetadata:\n  version: "1.0.0"\nupstream: https://example.com/upstream\n',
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
    checker: 'check-skills.mjs',
    faults: [
      'a description over the ceiling in rulesets/thresholds.json',
      'a non-vendored skill whose description has no trigger clause',
      'a skill with no version in frontmatter',
      'a dangling path reference in a skill body',
    ],
    files: {
      'THIRD-PARTY.md': '# Third-party code\n\nNothing vendored in this scratch tree.\n',
      // The ceiling is 100 so a 120-char description breaches it without a 1024-char literal.
      'rulesets/thresholds.json': JSON.stringify({ version: 1, skills: { descriptionMaxChars: 100 } }, null, 2) + '\n',
      '.agents/skills/eps/SKILL.md': skillFront(
        'eps',
        'Use when ' + 'x'.repeat(108),
        'license: MIT\nmetadata:\n  version: "1.0.0"\n',
      ) + '\nSee `docs/nowhere.mjs` for details.\n',
      '.agents/skills/zeta/SKILL.md': skillFront(
        'zeta',
        'A scratch skill whose description never says when to use it.',
        'license: MIT\nmetadata:\n  version: "1.0.0"\n',
      ),
      '.agents/skills/omega/SKILL.md': skillFront(
        'omega',
        'Use when a scratch skill needs a version fault.',
        'license: MIT\n',
      ),
    },
    expect: {
      exit: 1,
      messages: [
        'over the 100-char ceiling',
        'no "Use when/Use for" trigger clause',
        'no version in frontmatter',
        'dangling path reference: docs/nowhere.mjs',
      ],
    },
  },
  {
    checker: 'check-skills.mjs',
    faults: ['a thresholds file with no skills block, so the description ceiling cannot be enforced'],
    files: {
      'THIRD-PARTY.md': '# Third-party code\n\nNothing vendored in this scratch tree.\n',
      'rulesets/thresholds.json': JSON.stringify({ version: 1 }, null, 2) + '\n',
      '.agents/skills/any/SKILL.md': skillFront(
        'any',
        'Use when a scratch skill exists.',
        'license: MIT\nmetadata:\n  version: "1.0.0"\n',
      ),
    },
    expect: { exit: 1, messages: ['no "skills" block'] },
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

// ---------- the instruments' failure modes ----------
//
// Different invocation shape from the checkers above (these drive measure.mjs and perf.mjs
// directly), so they get their own section. The heavy page lives under /tmp/opencode, never
// in the repo.

const page = (body) =>
  `<!doctype html>\n<html><head><title>instrument scratch</title></head><body>${body}</body></html>\n`;

// A real, decodable PNG: width×height of random noise. Noise does not compress, so the served
// size is the raw size — and unlike a fake image (which Chrome abandons part-way through when
// it fails to decode), a valid image is downloaded in full.
function heavyPng(width, height) {
  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter: none
    randomBytes(width * 3).copy(raw, y * stride + 1);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

let instrumentFailures = 0;
const reportInstrument = (name, problems) => {
  if (problems.length === 0) console.log(`✓ ${name}`);
  else {
    instrumentFailures++;
    console.error(`✖ ${name}`);
    for (const problem of problems) console.error(`  ${problem}`);
  }
};

// perf.mjs must fail loudly when the performance block is missing from its thresholds file:
// a silent `{}` default turns a broken ruleset into "every budget passes".
{
  const root = join(GATE, 'perf-no-budgets');
  mkdirSync(join(root, 'rulesets'), { recursive: true });
  writeFileSync(join(root, 'rulesets', 'thresholds.json'), JSON.stringify({ version: 1 }, null, 2) + '\n');
  writeFileSync(join(root, 'index.html'), page('<p>A plain page that breaches nothing.</p>\n'));
  const proc = spawnSync(
    process.execPath,
    [join(REPO, 'scripts', 'perf.mjs'), join(root, 'index.html'), '--thresholds', join(root, 'rulesets', 'thresholds.json')],
    { cwd: REPO, encoding: 'utf8' },
  );
  const output = (proc.stdout || '') + (proc.stderr || '');
  const problems = [];
  if (proc.status === 0) problems.push('exited 0 — a missing performance block read as "all budgets pass"');
  if (!output.includes('performance')) problems.push('output never names the missing "performance" block');
  reportInstrument('perf.mjs fails loudly when the performance block is missing from the thresholds', problems);
}

// A genuinely heavy page must breach the transfer budget and exit 1. A 1024×1024 noise image
// is ~3MB served, well over the 1500KB budget in rulesets/thresholds.json.
{
  const heavy = '/tmp/opencode/heavy-page';
  rmSync(heavy, { recursive: true, force: true });
  mkdirSync(heavy, { recursive: true });
  writeFileSync(join(heavy, 'heavy.png'), heavyPng(1024, 1024));
  writeFileSync(join(heavy, 'index.html'), page('<img src="heavy.png" alt="heavy" width="800" height="600">\n'));
  const proc = spawnSync(process.execPath, [join(REPO, 'scripts', 'perf.mjs'), join(heavy, 'index.html')], {
    cwd: REPO,
    encoding: 'utf8',
    timeout: 120000,
  });
  const output = (proc.stdout || '') + (proc.stderr || '');
  const problems = [];
  if (proc.status !== 1) problems.push(`expected exit 1, got ${proc.status}`);
  if (!output.includes('FAIL') || !output.includes('transfer')) problems.push('no transfer breach reported');
  if (!output.includes('budget(s) exceeded')) problems.push('no "budget(s) exceeded" line');
  reportInstrument('perf.mjs reports the transfer breach and exits 1 on a heavy page', problems);
}

// measure.mjs must report an overflowing page exactly once. The former "hidden overflow"
// verdict fired only ever alongside the plain overflow verdict (same condition), so a page
// could get two FAIL lines for one fault. The real overflow check must still fire when
// overflow-x: hidden is masking it — and nothing else may duplicate it.
{
  const root = join(GATE, 'measure-hidden-overflow');
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, 'style.css'), 'body { overflow-x: hidden; margin: 0; }\n');
  writeFileSync(
    join(root, 'index.html'),
    `<!doctype html>\n<html><head><title>instrument scratch</title>` +
      `<link rel="stylesheet" href="style.css"></head>` +
      `<body><div style="width:2000px;height:80px;background:#333"></div></body></html>\n`,
  );
  const proc = spawnSync(
    process.execPath,
    [join(REPO, 'scripts', 'measure.mjs'), join(root, 'index.html'), '--width', '390', '--json'],
    { cwd: REPO, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  );
  let labels = [];
  try {
    labels = JSON.parse(proc.stdout || '').findings.filter((f) => !f.ok).map((f) => f.label);
  } catch {
    // handled below by the exit and overflow assertions
  }
  const problems = [];
  if (proc.status !== 1) problems.push(`expected exit 1, got ${proc.status}`);
  if (!labels.includes('390px overflow')) problems.push('the real overflow verdict did not fire');
  if (labels.includes('390px hidden overflow')) {
    problems.push('a duplicate "hidden overflow" verdict fired alongside "overflow"');
  }
  reportInstrument('measure.mjs reports a hidden-overflow page exactly once', problems);
}

if (failed || instrumentFailures) {
  const total = failed + instrumentFailures;
  console.error(`\n${total} of ${checks.length + 3} test(s) did not fail loudly on their faults.`);
  process.exit(1);
}

rmSync(GATE, { recursive: true, force: true });
rmSync('/tmp/opencode/heavy-page', { recursive: true, force: true });
console.log(`\nall ${checks.length + 3} test(s) fail loudly on known faults.`);
