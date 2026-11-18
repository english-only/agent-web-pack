#!/usr/bin/env node
// Every relative link in the pack's own markdown must resolve.
//
// The vendored engine taught this lesson: a copy without its referenced files is a fork that
// looks complete until someone follows a link. This checks the paths we control and reports the
// ones we do not (links into a borrowed skill are checked against the vendored copy).

// Optional root argument: the tree to scan (default: this repo, behaviour unchanged).
// scripts/test-gate.mjs builds scratch trees with known faults and points this checker at them.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const ROOT = process.argv[2] || '.';
const ROOTS = ['AGENTS.md', 'README.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'RELEASE.md', 'DECISIONS.md', 'OPEN-QUESTIONS.md', 'THIRD-PARTY.md', 'BUILD-PLAN.md', 'standards', 'tests', 'fixtures', 'samples'];
const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', '.work', '.playwright-mcp', '.freebuff']);

function markdownFiles(path, out = []) {
  let st;
  try {
    st = statSync(path);
  } catch {
    return out;
  }
  if (st.isDirectory()) {
    const name = path.split('/').pop();
    if (SKIP_DIRS.has(name)) return out;
    for (const child of readdirSync(path)) markdownFiles(join(path, child), out);
  } else if (path.endsWith('.md')) {
    out.push(path);
  }
  return out;
}

const files = ROOTS.flatMap((r) => markdownFiles(join(ROOT, r)));
const problems = [];
let checked = 0;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  // Markdown links and inline code paths: [x](path) and `path/to/file`
  const links = [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  const backticks = [...text.matchAll(/`([A-Za-z0-9._/-]+\.(?:md|mjs|json|sh|html|css|js|yml))`/g)].map((m) => m[1]);

  // Markdown links resolve from the file; inline-code paths are repository-relative, which is
  // how the pack's prose refers to its own files.
  const candidates = [
    ...links.map((l) => ({ link: l, base: dirname(file) })),
    // A bare filename in prose is a mention, not a path; only check path-shaped references.
    ...backticks.filter((l) => l.includes('/')).map((l) => ({ link: l, base: ROOT })),
  ];

  for (const { link, base } of candidates) {
    if (/^(https?:|mailto:|#)/.test(link)) continue;
    if (link.startsWith('<')) continue;
    const clean = link.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = resolve(base, clean);
    checked++;
    if (!existsSync(target)) {
      problems.push(`${file}: ${link}`);
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error(`✖ missing target — ${p}`);
  console.error(`\n${problems.length} broken link(s) out of ${checked} checked.`);
  process.exit(1);
}

console.log(`✓ links: ${checked} relative link(s) across ${files.length} markdown file(s) resolve.`);
