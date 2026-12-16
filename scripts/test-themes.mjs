#!/usr/bin/env node
// Theme-preset gate (assets/theme/*): for every industry preset,
//
//   lint     `node scripts/design-lint.mjs assets/theme/<id>/theme.md` exits 0
//            — the preset's DESIGN.md must be a clean, copy-paste-ready manifest;
//   contrast the four required text/background pairs (ink/surface,
//            ink-muted/surface, ink/surface-raised, accent-ink/accent), computed
//            from theme.json with the same WCAG 2.x formula the lint uses,
//            each ≥ 4.5:1 (WCAG AA);
//   honesty   the ratios hard-coded in theme.json's rationale match the
//            computed ones (a preset must not claim a check it didn't pass).
//
// Exit 0 clean, 1 on any failure. One line per preset, plus a summary.

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PRESETS = ['law', 'saas', 'cafe', 'studio', 'nonprofit'];
const AA = 4.5;

const luminance = (hex) => {
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};
const contrastRatio = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

let failed = false;
for (const slug of PRESETS) {
  const id = `theme/${slug}`;
  const dir = join(ROOT, 'assets/theme', slug);
  const fail = (msg) => {
    failed = true;
    console.error(`✖ ${id}: ${msg}`);
  };

  // 1. design-lint must be clean on the preset's own DESIGN.md
  const lint = spawnSync(process.execPath, ['scripts/design-lint.mjs', `assets/theme/${slug}/theme.md`], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (lint.status !== 0) {
    fail(`design-lint exit ${lint.status}${lint.stdout ? ` — ${lint.stdout.trim()}` : ''}`);
    continue;
  }

  // 2. contrast on the four required pairs, from theme.json
  const theme = JSON.parse(readFileSync(join(dir, 'theme.json'), 'utf8'));
  const c = theme.colors;
  const pairs = [
    ['ink/surface', c.ink, c.surface],
    ['inkMuted/surface', c.inkMuted, c.surface],
    ['ink/surfaceRaised', c.ink, c.surfaceRaised],
    ['accentInk/accent', c.accentInk, c.accent],
  ];
  const computed = pairs.map(([label, fg, bg]) => [label, contrastRatio(fg, bg)]);
  const below = computed.filter(([, v]) => v < AA);
  if (below.length > 0) {
    fail(below.map(([label, v]) => `${label} is ${v.toFixed(2)}:1 (below AA ${AA})`).join(', '));
    continue;
  }

  // 3. the rationale must hard-code exactly these ratios (no unverified claims)
  const mismatches = [];
  for (const [label, fg, bg] of pairs) {
    const stated = `${contrastRatio(fg, bg).toFixed(2)}:1`;
    if (!theme.rationale.includes(stated)) {
      mismatches.push(`${label} ${stated} not stated in theme.json rationale`);
    }
  }
  if (mismatches.length > 0) {
    fail(mismatches.join('; '));
    continue;
  }

  const ratios = computed.map(([label, v]) => `${label} ${v.toFixed(2)}:1`).join(', ');
  console.log(`✓ ${id} — design-lint clean, contrast ≥ ${AA}:1 AA (${ratios})`);
}

if (failed) {
  console.error(`✖ theme presets: 1 or more failed`);
  process.exit(1);
}
console.log(`✓ ${PRESETS.length} theme presets pass design-lint and WCAG AA contrast.`);
