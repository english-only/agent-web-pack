#!/usr/bin/env node
// Self-test for the discovery gate. Asserts that discover-lint.mjs catches
// every rule it claims to enforce, and that all seven shipped banks pass.
// Fixtures are generated fresh in /tmp/opencode/discovery-test — no committed
// fixtures to go stale.
//
// One line per case; exits 1 if any case fails.

import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LINT = join(ROOT, 'scripts/discover-lint.mjs');
const BANKS = join(ROOT, 'questions');
const TMP = '/tmp/opencode/discovery-test';

let failedCases = 0;
function report(ok, name, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failedCases++;
}

function runLint(args) {
  const r = spawnSync('node', [LINT, ...args], { encoding: 'utf8', cwd: ROOT });
  return { code: r.status, out: r.stdout + r.stderr };
}

function lintFixture(name, bank) {
  const file = join(TMP, `${name}.json`);
  writeFileSync(file, JSON.stringify(bank, null, 2));
  const r = spawnSync('node', [LINT, '--file', file, '--json'], { encoding: 'utf8', cwd: ROOT });
  let parsed = null;
  try { parsed = JSON.parse(r.stdout); } catch { /* crash path */ }
  return { code: r.status, out: r.stdout + r.stderr, parsed };
}

// --- fixture material ------------------------------------------------------

const BASE_OPTIONS = {
  purpose: ['Take bookings', 'Sell products', 'Collect enquiries', 'Share knowledge'],
  audience: ['New visitors', 'Returning clients', 'Other businesses', 'Local community'],
  industry: ['Local services', 'Online shop', 'Professional advice', 'Creative work'],
  tone: ['Warm and friendly', 'Calm and precise', 'Bold and energetic', 'Plain and direct'],
  success: ['More enquiries', 'Direct sales', 'Fewer calls', 'Better impression'],
  scale: ['One page', 'A few pages', 'Many pages', 'Grows over time'],
  pages: ['Home and contact', 'Home, services, about', 'Home and blog', 'Full shop'],
  constraints: ['Fixed budget', 'Part-time hours', 'Non-technical team', 'Existing tools'],
  content: ['All ready', 'Partly ready', 'Needs drafting', 'Photos to gather'],
  integrations: ['None', 'Email only', 'Payments', 'Booking tool'],
  must_keep: ['Nothing', 'Logo and colours', 'Written copy', 'Reviews'],
  deadline: ['No fixed date', 'Within a month', 'Before an event', 'In stages'],
};

const SETS = {
  purpose: 'brief.purpose', audience: 'brief.audience', industry: 'brief.industry',
  tone: 'brief.tone', success: 'brief.success_criterion', scale: 'brief.scale',
  pages: 'brief.pages', constraints: 'brief.constraints', content: 'brief.content',
  integrations: 'brief.integrations', must_keep: 'brief.must_keep', deadline: 'brief.deadline',
};

function question(topic, batch, i = 0) {
  return {
    id: `q-${topic}-${i}`,
    topic,
    question: `Which ${topic} fits this project best, option set ${i}?`,
    options: BASE_OPTIONS[topic],
    default: BASE_OPTIONS[topic][0],
    sets: SETS[topic],
    batch,
    domains: ['process'],
  };
}

function bank(questions) {
  return { domain: 'process', questions };
}

// A valid bank: five batch-one questions (distinct topics) plus one batch-two.
const VALID_SIX = bank([
  question('purpose', 1), question('audience', 1), question('industry', 1),
  question('tone', 1), question('success', 1),
  question('pages', 2),
]);

// An eleventh- and twelfth-topic bank totalling 11 — only the ceiling can fire.
const ELEVEN = bank([
  question('purpose', 1), question('audience', 1), question('industry', 1),
  question('tone', 1), question('success', 1), question('scale', 1),
  question('pages', 2), question('constraints', 2), question('content', 2),
  question('integrations', 2), question('must_keep', 2),
]);

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });

// --- cases -----------------------------------------------------------------

// 1. Every shipped bank passes.
const all = runLint([]);
report(all.code === 0, 'all seven banks pass the gate', all.code === 0 ? '' : all.out.trim());

// 2. A yes/no question fails.
const yesno = structuredClone(VALID_SIX);
yesno.questions[0].question = 'Do you need a blog on this site?';
let r = lintFixture('yes-no', yesno);
report(r.code === 1 && r.out.includes('yes-no'), 'yes/no question is rejected');

// 3. Duplicate options fail.
const dupOpts = structuredClone(VALID_SIX);
dupOpts.questions[0].options = ['Take bookings', 'Sell products', 'Take bookings', 'Share knowledge'];
r = lintFixture('dup-options', dupOpts);
report(r.code === 1, 'duplicate options are rejected');

// 4. Six questions in one batch+topic: the count rule holds (6 ≤ 10) but the
//    topic-duplicate rule fires.
const sixBatch = bank([
  question('purpose', 1), question('audience', 1), question('industry', 1),
  question('tone', 1), question('success', 1),
  question('purpose', 1, 1),
]);
r = lintFixture('six-same-batch', sixBatch);
report(r.code === 0 || !r.out.includes('ceiling'), 'six questions stay inside the count rule');
report(r.code === 1 && r.out.includes('topic-dup'), 'a sixth question in the same batch+topic is rejected');

// 5. Eleven questions breach the ceiling even when every topic is distinct.
r = lintFixture('eleven', ELEVEN);
report(r.code === 1 && r.out.includes('ceiling'), 'eleven distinct-topic questions breach the ceiling of ten');

// 6. A `sets` pointing at a nonexistent DESIGN.md field fails.
const badSets = structuredClone(VALID_SIX);
badSets.questions[0].sets = 'brief.budget';
r = lintFixture('bad-sets', badSets);
report(r.code === 1 && r.out.includes('sets-field'), 'sets naming a nonexistent brief field is rejected');

// 7. A default outside the four options fails.
const badDefault = structuredClone(VALID_SIX);
badDefault.questions[0].default = 'Something else entirely';
r = lintFixture('bad-default', badDefault);
report(r.code === 1 && r.out.includes('default-in-options'), 'default outside the options is rejected');

// 8. A question not ending in '?' fails the schema.
const noMark = structuredClone(VALID_SIX);
noMark.questions[0].question = 'Tell me what this site should do';
r = lintFixture('no-mark', noMark);
report(r.code === 1, 'question without a final "?" is rejected');

// 9. The seven banks really are seven files covering all domains.
const bankFiles = ['frontend', 'backend', 'security', 'ops', 'content', 'process', 'ai-ui']
  .map((d) => join(BANKS, `${d}.json`));
const missing = bankFiles.filter((f) => !existsSync(f));
report(missing.length === 0 && all.code === 0, 'bank files exist for all seven domains',
  missing.length ? `missing: ${missing.join(', ')}` : '');

process.exit(failedCases === 0 ? 0 : 1);
