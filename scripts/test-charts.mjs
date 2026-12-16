#!/usr/bin/env node
// Validates assets/chart/echarts: every recipe JSON parses and carries the
// required ECharts structure (series + axes or a pie series, aria enabled),
// and the demo passes html-validate. Exits non-zero on any failure.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetDir = path.join(repoRoot, 'assets', 'chart', 'echarts');
const recipes = ['line.json', 'bar.json', 'donut.json'];

let failed = false;
const fail = (line) => {
  failed = true;
  console.log(line);
};

const results = await Promise.allSettled(
  recipes.map(async (name) => {
    const raw = await readFile(path.join(assetDir, 'recipes', name), 'utf8');
    return { name, option: JSON.parse(raw) };
  })
);

for (let i = 0; i < recipes.length; i += 1) {
  const settled = results[i];
  if (settled.status === 'rejected') {
    fail(`${recipes[i]}: FAILED — does not parse as JSON (${settled.reason.message.split('\n')[0]})`);
    continue;
  }
  const { name, option } = settled.value;
  const series = option.series;
  const isPie = Array.isArray(series) && series.length > 0 && series.every((s) => s.type === 'pie');
  const isCartesian = Array.isArray(series) && series.length > 0
    && option.xAxis && option.yAxis
    && series.every((s) => s.type === 'line' || s.type === 'bar');
  const ariaOn = option.aria && option.aria.enabled === true;

  if (!Array.isArray(series) || series.length === 0) {
    fail(`${name}: FAILED — no series array`);
  } else if (!isPie && !isCartesian) {
    fail(`${name}: FAILED — series must be line/bar with xAxis+yAxis, or type 'pie'`);
  } else if (!ariaOn) {
    fail(`${name}: FAILED — aria.enabled is not true`);
  } else if (!option.title || !option.title.text) {
    fail(`${name}: FAILED — title.text missing (drives the aria description)`);
  } else {
    const kind = isPie ? 'pie' : 'cartesian';
    console.log(`${name}: OK — ${kind} option, ${series.length} series, aria on`);
  }
}

const demo = path.join(assetDir, 'demo.html');
const htmlValidate = spawnSync('npx', ['html-validate', demo], {
  cwd: repoRoot,
  encoding: 'utf8',
  shell: process.platform === 'win32'
});
if (htmlValidate.status !== 0) {
  fail(`demo.html: FAILED — html-validate exit ${htmlValidate.status}`);
  if (htmlValidate.stdout) process.stdout.write(htmlValidate.stdout);
  if (htmlValidate.stderr) process.stderr.write(htmlValidate.stderr);
} else {
  console.log('demo.html: OK — html-validate clean');
}

process.exit(failed ? 1 : 0);
