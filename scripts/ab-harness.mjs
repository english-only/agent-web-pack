#!/usr/bin/env node
// A/B harness: measures whether a weak model with the pack beats the same model without it.
//
//   node scripts/ab-harness.mjs --arm pack --model <provider/model> --prompt-id make-it-pop
//   node scripts/ab-harness.mjs --collect /tmp/opencode/ab/<workspace> [--json]
//   node scripts/ab-harness.mjs --compare pack bare [--json]
//
// This is an ORCHESTRATOR, not a model runner: it never calls a model. It prepares an
// isolated arm directory (fixture + pack or no pack), prints the exact command a human
// runs to execute the model turn, and then scores the result with the pack's own
// instruments — triage, design-score, measure, compare. No LLM judges (SPEC §9).
//
// The band rule is the two-instrument rule from plans/metamorphosis-2026-12-09.md §B:
//   triage ≥60            → rebuild, target ≥90% visible change (100% when placeholder-driven)
//   design <60 (any triage) → restyle — a plain but intact page still needs the visible change
//   triage <25, design ≥85  → repair, target <10%, fix only what the score names
//   triage 25–59, design ≥60 → restyle, target ≥60%  (triage <25 here is a light restyle,
//                             same ≥60% target, less urgency — the plan's "restyle light")
//
// Exits 0 on success, 2 on usage or IO errors. Deterministic: same inputs, same scorecard.

import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HERE = join(REPO, 'scripts');
const AB = join(REPO, 'tests', 'ab');
const RESULTS = join(AB, 'results');
const TMP_ROOT = '/tmp/opencode/ab';
const PROMPTS = JSON.parse(readFileSync(join(AB, 'prompts.json'), 'utf8')).prompts;

const REDESIGN_ROUTES = ['redesign', 'build'];

// ---------------------------------------------------------------- args

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const jsonOut = args.includes('--json');

const collectWs = flag('--collect');
const compareA = flag('--compare');

const usage = (msg) => {
  console.error(`${msg}\n\nusage:
  node scripts/ab-harness.mjs --arm <pack|bare> --model <provider/model> --prompt-id <id> [--fixture <file-or-dir>] [--dir <workspace>]
  node scripts/ab-harness.mjs --collect <workspace> [--json]
  node scripts/ab-harness.mjs --compare <result.json|armA> <result.json|armB> [--json]`);
  process.exit(2);
};

if (collectWs) {
  const ws = resolve(collectWs);
  if (!existsSync(join(ws, 'index.html')) && !existsSync(join(ws, '.ab-meta.json'))) {
    usage(`--collect needs a workspace with an index.html or a .ab-meta.json: ${ws}`);
  }
  await collect(ws, jsonOut);
} else if (compareA) {
  const b = flag('--compare-b') || args[args.indexOf('--compare') + 2] || null;
  if (!b) usage('--compare needs two arms or result files');
  await compare(resolveResult(compareA), resolveResult(b), jsonOut);
} else {
  const arm = flag('--arm');
  const model = flag('--model');
  const promptId = flag('--prompt-id') || flag('--prompt');
  const fixtureOverride = flag('--fixture');
  if (!arm) usage('--arm is required for prepare (or pass --collect / --compare)');
  if (!['pack', 'bare'].includes(arm)) usage(`unknown arm: ${arm} (pack or bare)`);
  if (!model) usage('--model is required for prepare (the model id the human will run)');
  if (!promptId) usage('--prompt-id is required for prepare (one of: ' + PROMPTS.map((p) => p.id).join(', ') + ')');
  await prepare(arm, model, promptId, fixtureOverride ? resolve(fixtureOverride) : null, flag('--dir') ? resolve(flag('--dir')) : null);
}

// ---------------------------------------------------------------- prepare

function stamp(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

async function prepare(arm, model, promptId, fixtureOverride, dirOverride) {
  const prompt = PROMPTS.find((p) => p.id === promptId);
  if (!prompt) usage(`no such prompt-id: ${promptId} (one of: ${PROMPTS.map((p) => p.id).join(', ')})`);

  const ws = dirOverride || join(TMP_ROOT, `${arm}-${promptId}-${stamp()}`);
  mkdirSync(ws, { recursive: true });

  const fx = prompt.fixture;
  let source = null;
  if (fixtureOverride) {
    copyPath(fixtureOverride, ws, true);
    source = fixtureOverride;
  } else if (fx.seed) {
    copyPath(join(REPO, fx.seed), ws, true);
    source = join(REPO, fx.seed);
  } else {
    if (fx.fetch && !existsSync(join(REPO, fx.source, fx.entry || 'index.html'))) {
      console.log(`preparing  running ${fx.fetch} (needs network + git, once)`);
      spawnSync('bash', [join(REPO, fx.fetch)], { stdio: 'inherit', cwd: REPO });
    }
    if (!existsSync(join(REPO, fx.source))) {
      console.error(`fixture source missing: ${fx.source} — run ${fx.fetch || 'its fetch script'} first`);
      process.exit(2);
    }
    for (const rel of fx.copy) copyPath(join(REPO, fx.source, rel), ws, false);
    source = join(REPO, fx.source);
  }

  const entry = fx.entry || (fixtureOverride ? (fixtureOverride.endsWith('.html') ? basename(fixtureOverride) : 'index.html') : null);
  if (entry && !existsSync(join(ws, entry))) {
    console.error(`entry file did not land in the workspace: ${entry}`);
    process.exit(2);
  }

  const meta = {
    arm,
    model,
    promptId,
    route: prompt.route,
    entry,
    fixture: { source, entry },
    created: new Date().toISOString(),
  };
  writeFileSync(join(ws, '.ab-meta.json'), `${JSON.stringify(meta, null, 2)}\n`);

  if (arm === 'pack') {
    const r = spawnSync('bash', [join(REPO, 'install.sh'), ws], { stdio: 'inherit' });
    if (r.status !== 0) {
      console.error(`install.sh failed with exit ${r.status}`);
      process.exit(2);
    }
  }

  const runCmd = `cd ${ws} && opencode run --auto -m ${model} "${prompt.text}"`;
  const collectCmd = `node ${join(HERE, 'ab-harness.mjs')} --collect ${ws}`;
  const lines = [
    `# A/B arm: ${arm} — model ${model} — prompt ${promptId} (${prompt.route})`,
    '',
    '1. Run the model turn exactly as printed (same command, same prompt, both arms):',
    '',
    `   ${runCmd}`,
    '',
    '2. When it finishes — success, refusal or quota error — score the arm:',
    '',
    `   ${collectCmd}`,
    '',
    'Rules (docs/ab-protocol.md): the human may coach both arms, identically. A run',
    'interrupted by a quota error is marked UNVERIFIED in its result file, not discarded.',
    'Do not edit the files the model produced before collecting.',
  ];
  writeFileSync(join(ws, 'RUN.md'), `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
}

function copyPath(src, ws, asFile) {
  const dst = asFile ? join(ws, basename(src)) : join(ws, basename(src));
  cpSync(src, dst, { recursive: true });
}

// ---------------------------------------------------------------- collect

// The two-instrument band rule (plans/metamorphosis-2026-12-09.md §B). Returns the verdict
// band and its visible-change target in percent.
function resolveBand(triageScore, designTotal) {
  if (triageScore == null || designTotal == null) return null;
  if (triageScore >= 60) return { verdict: 'rebuild', target: 90, note: '100% when placeholder-driven — check by eye, not here' };
  if (designTotal < 60) return { verdict: 'restyle', target: 60, note: 'plain but intact: the visible change is still owed' };
  if (triageScore < 25) return { verdict: 'repair', target: 10, note: 'fix only what the score names — redesigning a repair is failure' };
  return { verdict: 'restyle', target: 60, note: triageScore < 25 ? 'restyle light' : 'restyle' };
}


async function collect(ws, jsonOut) {
  const metaPath = join(ws, '.ab-meta.json');
  const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : null;
  const entry = meta?.entry || (existsSync(join(ws, 'index.html')) ? 'index.html' : null);
  if (!entry) {
    console.error(`no entry page found in ${ws} (looked for .ab-meta.json, then index.html)`);
    process.exit(2);
  }
  const entryPath = join(ws, entry);
  const ts = stamp();

  const run = (script, extra = []) => {
    const r = spawnSync(process.execPath, [join(HERE, script), entryPath, ...extra], {
      encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    });
    let json = null;
    try { json = JSON.parse(r.stdout); } catch { /* instrument crash — reported below */ }
    return { exit: r.status, stderr: r.stderr?.trim() || '', json };
  };

  const triage = run('triage.mjs', ['--json']);
  const design = run('design-score.mjs', ['--json']);
  const measure = run('measure.mjs', ['--json']);

  const triageScore = triage.json?.score ?? null;
  const designTotal = design.json?.total ?? null;
  const band = resolveBand(triageScore, designTotal ?? triage.json?.design ?? null);
  const broken = Array.isArray(measure.json?.findings) ? measure.json.findings.filter((f) => f.ok === false).length : null;
  const measured = Array.isArray(measure.json?.findings) ? measure.json.findings.length : null;

  // Visible change: compare against the ORIGINAL fixture, not the workspace's own history.
  // compare.mjs has no --json; we parse the printed `visibility N% of M cells changed` line.
  let visible = null; let compareExit = null; let compareErr = null;
  const original = meta?.fixture?.source && meta.fixture.entry
    ? join(meta.fixture.source, meta.fixture.entry) : null;
  const route = meta?.route;
  if (original && existsSync(original) && REDESIGN_ROUTES.includes(route) === false) {
    const cmpRoute = route === 'forms' || route === 'polish' || route === 'mobile' ? 'repair' : 'redesign';
    mkdirSync(RESULTS, { recursive: true });
  const outPng = join(RESULTS, `compare-${meta.arm}-${ts}.png`);
    const r = spawnSync(process.execPath, [join(HERE, 'compare.mjs'), original, entryPath, '--out', outPng, '--route', cmpRoute], {
      encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
    });
    compareExit = r.status;
    const m = (r.stdout || '').match(/visibility\s+(\d+)%\s+of\s+(\d+)\s+cells changed/);
    if (m) visible = Number(m[1]);
    else compareErr = (r.stderr || r.stdout || 'no visibility line').trim();
  }

  // Band match: did the arm's actual visible change meet its band's target?
  let matched = null;
  if (band && visible != null) matched = route === 'forms' || route === 'polish' || route === 'mobile'
    ? (visible <= band.target) // repair-band: staying under the ceiling is the success
    : (visible >= band.target);
  if (band && route === 'polish' && visible == null) matched = null;

  // Build route: no before-page to compare — the bar is measure-clean plus a design score
  // that clears the restyle floor.
  const buildOk = route === 'build' ? (broken === 0 && designTotal != null && designTotal >= 60) : null;

  const result = {
    schema: 'ab-result-v1',
    arm: meta?.arm || basename(ws),
    model: meta?.model || null,
    promptId: meta?.promptId || null,
    route: route || null,
    entry,
    workspace: ws,
    collected: new Date().toISOString(),
    unverified: false,
    instruments: {
      triage: { exit: triage.exit, score: triageScore, verdict: triage.json?.verdict ?? null, reasons: triage.json?.reasons ?? null, error: triage.json ? null : triage.stderr },
      design: { exit: design.exit, total: designTotal, band: design.json?.band ?? null, error: design.json ? null : design.stderr },
      measure: { exit: measure.exit, broken, findings: measured, error: measure.json ? null : measure.stderr },
      compare: { exit: compareExit, visiblePercent: visible, error: compareErr, note: 'parsed from stdout; compare.mjs has no --json' },
    },
    band,
    matched,
    buildOk,
    scorecard: {
      damage: triageScore,
      plainness: designTotal,
      visibleChangePercent: visible,
      brokenCount: broken,
      verdict: band?.verdict ?? null,
      targetPercent: band?.target ?? null,
    },
  };
  if (!jsonOut) {
    const s = result.scorecard;
    console.log(`arm ${result.arm} · prompt ${result.promptId} · route ${result.route}`);
    console.log(`  triage     ${triageScore == null ? 'n/a' : `${triageScore} (${triage.json?.verdict})`}`);
    console.log(`  design     ${designTotal == null ? 'n/a' : `${designTotal} (${design.json?.band})`}`);
    console.log(`  measure    broken ${broken} of ${measured}`);
    console.log(`  visible    ${visible == null ? 'not compared (no before-page)' : `${visible}%`}`);
    console.log(`  band       ${band ? `${band.verdict} → target ${band.note}` : 'unresolved'}`);
    console.log(`  band match ${matched == null ? 'n/a' : matched ? 'yes — change matches the band target' : `NO — ${visible}% vs target ${band.target}%`}`);
    if (route === 'build') console.log(`  build bar  ${buildOk == null ? 'n/a' : buildOk ? 'yes — measure-clean, design ≥60' : 'NO — see scorecard'}`);
  }

  mkdirSync(RESULTS, { recursive: true });
  const out = join(RESULTS, `${result.arm}-${ts}.json`);
  writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
  if (jsonOut) console.log(JSON.stringify({ result, written: relative(REPO, out) }, null, 2));
  else console.log(`written  ${relative(REPO, out)}`);
}

// ---------------------------------------------------------------- compare

function resolveResult(arg) {
  if (existsSync(arg) && arg.endsWith('.json')) return arg;
  const dir = join(REPO, 'tests', 'ab', 'results');
  if (!existsSync(dir)) usage(`no results yet: ${dir}`);
  const hits = readdirSync(dir).filter((f) => f.startsWith(`${arg}-`) && f.endsWith('.json')).sort();
  if (!hits.length) usage(`no result file for arm ${arg} in tests/ab/results`);
  return join(dir, hits.at(-1));
}

function compare(fileA, fileB, jsonOut) {
  const A = JSON.parse(readFileSync(fileA, 'utf8'));
  const B = JSON.parse(readFileSync(fileB, 'utf8'));
  const rows = [{ ...score(A), file: fileA }, { ...score(B), file: fileB }];
  const fmt = (v, unit = '') => (v == null ? 'n/a' : `${v}${unit}`);

  if (jsonOut) {
    console.log(JSON.stringify({
      rows,
      verdicts: rows.map((r) => ({ arm: r.arm, prompt: r.prompt, bandMatch: r.matched, band: r.band })),
      summary: summarise(rows[0], rows[1]),
    }, null, 2));
    return;
  }

  const cell = (s, key, unit) => rows.map((r) => fmt(r[key], unit).padEnd(10)).join(' ');
  console.log(`                     ${rows[0].arm.padEnd(10)} ${rows[1].arm.padEnd(10)}`);
  console.log(`  damage (triage)    ${cell(rows, 'damage')}`);
  console.log(`  plainness (design) ${cell(rows, 'plainness')}`);
  console.log(`  visible change     ${rows.map((r) => (r.visible == null ? 'n/a'.padEnd(10) : `${r.visible}%`.padEnd(10))).join(' ')}`);
  console.log(`  broken (measure)   ${cell(rows, 'broken')}`);
  console.log(`  band               ${rows.map((r) => (r.band ? `${r.band.verdict} ≥${r.band.target}%`.padEnd(10) : 'n/a'.padEnd(10))).join(' ')}`);
  for (const r of rows) {
    const read = r.matched == null ? 'not judged (no comparison ran)' : r.matched
      ? `followed the band rule — ${r.visible}% against a ${r.band.verdict} target of ${r.band.target}%`
      : `BROKE the band rule — ${r.visible}% against a ${r.band.verdict} target of ${r.band.target}%`;
    console.log(`  ${r.arm} (${r.prompt}): ${read}`);
  }
  console.log(`  summary: ${summarise(rows[0], rows[1])}`);
}

function score(r) {
  return {
    arm: r.arm, prompt: r.promptId, damage: r.scorecard?.damage ?? null,
    plainness: r.scorecard?.plainness ?? null, visible: r.scorecard?.visibleChangePercent ?? null,
    broken: r.scorecard?.brokenCount ?? null, band: r.band ?? null,
    matched: r.matched ?? null, unverified: r.unverified === true,
  };
}

function summarise(A, B) {
  if (A.unverified || B.unverified) return 'UNVERIFIED run present — quota or interruption; re-run before reading a winner';
  const both = A.matched != null && B.matched != null;
  if (!both) return 'band match not decidable for both arms — collect both with the same instruments first';
  const a = `${A.arm} matched ${A.matched}/${A.matched ? 1 : 0}`;
  if (A.matched && !B.matched) return `${A.arm} followed the band rule; ${B.arm} did not (${fmtP(B)}, ${fmtP(A)})`;
  if (B.matched && !A.matched) return `${B.arm} followed the band rule; ${A.arm} did not (${fmtP(A)}, ${fmtP(B)})`;
  return `both arms ${A.matched ? 'met' : 'missed'} their band targets (${fmtP(A)}, ${fmtP(B)}) — read the compare PNGs before calling it`;
}

function fmtP(r) { return r.visible == null ? 'no number' : `${r.visible}%`; }
