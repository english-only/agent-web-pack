#!/usr/bin/env node
// Profile tests for install.sh (SPEC §11).
//
// Each of the four profiles gets a fresh directory under /tmp/opencode and three runs:
// a real install, a --dry-run into an empty directory (which must write nothing), and a
// second real install (which must be a no-op). A conflict case proves a pre-existing real
// file is reported and skipped without --yes, and replaced with it.
//
// Expected and forbidden asset subtrees are derived from the pack's own assets/ directory,
// so the test stays correct as Task C and Task D add asset types. Run via `npm run check:install`.

import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = '/tmp/opencode/install';

const DESIGN_PREFIXES = ['theme', 'section', 'motion', 'font', 'icons', 'manifest'];
const ENGINEERING_PREFIXES = ['gate', 'config', 'security'];

// The asset subtrees the pack currently ships, by name.
const packAssets = existsSync(join(REPO, 'assets'))
  ? readdirSync(join(REPO, 'assets')).filter((n) => statSync(join(REPO, 'assets', n)).isDirectory())
  : [];
const assetsFor = (prefixes) => packAssets.filter((n) => prefixes.some((p) => n.startsWith(p)));

const PROFILES = [
  { name: 'core', assets: [], forbiddenAssets: packAssets },
  { name: 'design', assets: assetsFor(DESIGN_PREFIXES), forbiddenAssets: packAssets.filter((n) => !DESIGN_PREFIXES.some((p) => n.startsWith(p))) },
  { name: 'engineering', assets: assetsFor(ENGINEERING_PREFIXES), forbiddenAssets: packAssets.filter((n) => !ENGINEERING_PREFIXES.some((p) => n.startsWith(p))) },
  { name: 'full', assets: packAssets, forbiddenAssets: [] },
];

function run(args, { allowFail = false } = {}) {
  const proc = spawnSync('bash', [join(REPO, 'install.sh'), ...args], { cwd: REPO, encoding: 'utf8' });
  const result = { status: proc.status ?? -1, output: (proc.stdout || '') + (proc.stderr || '') };
  if (!allowFail && result.status !== 0) {
    throw new Error(`install.sh ${args.join(' ')} exited ${result.status}: ${result.output.slice(0, 200)}`);
  }
  return result;
}

const fresh = (name) => {
  const dir = join(INSTALL, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
};

let failed = 0;
const problems = (label, list) => {
  if (list.length === 0) return false;
  failed++;
  console.error(`✖ ${label}`);
  for (const problem of list) console.error(`  ${problem}`);
  return true;
};

for (const profile of PROFILES) {
  // Core paths every profile installs. Assets are added per profile, derived from the pack.
  const expected = [
    'AGENTS.md', 'CLAUDE.md', '.claude', '.claude/skills', '.agents', '.agents/skills',
    'DOMAINS', 'standards', 'tokens', 'rulesets', 'schemas', 'scripts',
    '.cursor/rules/agent-web-pack.mdc',
    ...profile.assets.map((n) => join('assets', n)),
  ];
  const forbidden = [...profile.forbiddenAssets.map((n) => join('assets', n))];
  if (profile.name === 'core') forbidden.push('assets');

  // --- a real install into a fresh directory ---
  const dir = fresh(profile.name);
  const first = run([dir, `--profile=${profile.name}`]);
  const problems1 = [];
  if (first.status !== 0) problems1.push(`install exited ${first.status}`);
  for (const path of expected) {
    if (!existsSync(join(dir, path))) problems1.push(`missing expected path: ${path}`);
  }
  for (const path of forbidden) {
    if (existsSync(join(dir, path))) problems1.push(`unexpected path created: ${path}`);
  }
  // Links must point back into the pack — a copied tree would drift.
  for (const path of ['AGENTS.md', 'standards', 'tokens', 'scripts', 'DOMAINS']) {
    if (lstatSync(join(dir, path)).isSymbolicLink() === false) problems1.push(`${path} is not a symlink`);
  }
  if (readlinkSync(join(dir, 'standards')) !== join(REPO, 'standards')) {
    problems1.push('standards link does not point into the pack');
  }
  problems1.length === 0
    ? console.log(`✓ profile ${profile.name}: ${expected.length} path(s) present, ${forbidden.length} forbidden path(s) absent`)
    : problems(`profile ${profile.name} install`, problems1);

  // --- a second run is a no-op ---
  const second = run([dir, `--profile=${profile.name}`]);
  const problems2 = [];
  if (second.status !== 0) problems2.push(`second install exited ${second.status}`);
  if (!second.output.includes('nothing to do')) problems2.push('second run did not report "nothing to do"');
  if (!second.output.includes('0 change(s)')) problems2.push('second run reported changes');
  problems(`profile ${profile.name} idempotency`, problems2);

  // --- --dry-run writes nothing ---
  const dryDir = fresh(`${profile.name}-dry`);
  const before = readdirSync(dryDir);
  const dry = run([dryDir, `--profile=${profile.name}`, '--dry-run']);
  const problems3 = [];
  if (dry.status !== 0) problems3.push(`dry run exited ${dry.status}`);
  if (!dry.output.includes('would ')) problems3.push('dry run printed no "would" operations');
  if (!dry.output.includes('Nothing was written')) problems3.push('dry run did not state it wrote nothing');
  const after = readdirSync(dryDir);
  if (before.length !== 0 || after.length !== 0) {
    problems3.push(`dry run wrote files: before [${before}] after [${after}]`);
  }
  problems(`profile ${profile.name} dry run`, problems3);

  rmSync(dryDir, { recursive: true, force: true });
}

// --- a conflicting real file is reported and skipped without --yes, replaced with it ---
{
  const dir = fresh('conflict');
  writeFileSync(join(dir, 'AGENTS.md'), '# my own notes\n');
  const first = run([dir, '--profile=full']);
  const problems1 = [];
  if (first.status !== 0) problems1.push(`install exited ${first.status}`);
  if (!first.output.includes('skipped AGENTS.md (exists; use --yes to replace)')) {
    problems1.push('no "skipped ... use --yes to replace" report');
  }
  if (readFileSync(join(dir, 'AGENTS.md'), 'utf8') !== '# my own notes\n') {
    problems1.push('the pre-existing file was modified without --yes');
  }
  if (!existsSync(join(dir, 'CLAUDE.md'))) problems1.push('unrelated installs did not proceed past the conflict');
  problems1.length === 0
    ? console.log('✓ conflict: real AGENTS.md reported and skipped without --yes')
    : problems('conflict handling without --yes', problems1);

  const second = run([dir, '--profile=full', '--yes']);
  const problems2 = [];
  if (second.status !== 0) problems2.push(`install --yes exited ${second.status}`);
  if (!second.output.includes('replaced AGENTS.md')) problems2.push('no "replaced AGENTS.md" report');
  if (lstatSync(join(dir, 'AGENTS.md')).isSymbolicLink() === false) {
    problems2.push('AGENTS.md was not replaced with the pack link');
  }
  problems('conflict handling with --yes', problems2);

  // --- unknown profile and unknown option are rejected ---
  const badProfile = run([dir, '--profile=nope'], { allowFail: true });
  if (badProfile.status !== 1) problems('unknown profile rejected', [`exited ${badProfile.status}, expected 1`]);
  else console.log('✓ unknown profile rejected with exit 1');
  const badOption = run([dir, '--wat'], { allowFail: true });
  if (badOption.status !== 1) problems('unknown option rejected', [`exited ${badOption.status}, expected 1`]);
  else console.log('✓ unknown option rejected with exit 1');

  rmSync(dir, { recursive: true, force: true });
}

// --- the classic invocation still works (backward compatibility) ---
{
  const dir = fresh('legacy');
  const legacy = run([dir]);
  const problems1 = [];
  if (legacy.status !== 0) problems1.push(`./install.sh <dir> exited ${legacy.status}`);
  if (!legacy.output.includes('profile: full')) problems1.push('default profile is not full');
  for (const path of ['AGENTS.md', 'standards', 'DOMAINS', ...packAssets.map((n) => join('assets', n))]) {
    if (!existsSync(join(dir, path))) problems1.push(`full profile missing ${path}`);
  }
  problems('legacy invocation', problems1);
  rmSync(dir, { recursive: true, force: true });
}

if (failed) {
  console.error(`\n${failed} install test group(s) failed.`);
  process.exit(1);
}

// --- destructive-path guards (added after an audit found --yes could rm -rf user directories) ---

function guardCase(name, fn) {
  try {
    const out = fn();
    console.log(`✓ ${name}${out ? ` — ${out}` : ''}`);
  } catch (err) {
    failed++;
    console.error(`✖ ${name} — ${err.message}`);
  }
}

guardCase('user directory with files is never deleted by --yes', () => {
  const dir = fresh('danger-dir');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  writeFileSync(join(dir, 'scripts', 'mine.sh'), 'USER SECRET WORK\n');
  run([dir, '--yes']);
  const kept = readFileSync(join(dir, 'scripts', 'mine.sh'), 'utf8');
  if (!kept.includes('USER SECRET WORK')) throw new Error('user file was deleted');
  return 'file survived';
});

guardCase('root is refused', () => {
  const r = run(['/', '--dry-run'], { allowFail: true });
  if (!/refusing to install into a system directory/.test(r.output)) throw new Error('no refusal');
  return 'refused';
});

guardCase('home is refused', () => {
  const r = run([process.env.HOME, '--dry-run'], { allowFail: true });
  if (!/refusing to install directly into the home directory/.test(r.output)) throw new Error('no refusal');
  return 'refused';
});

console.log(`\nall install tests passed for ${PROFILES.map((p) => p.name).join(', ')} plus conflict and legacy checks.`);
