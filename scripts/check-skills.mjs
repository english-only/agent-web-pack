#!/usr/bin/env node
// Validate every skill against the Agent Skills specification (agentskills.io) and against the
// writing-skills standard's frontmatter rules: a description that says only when to use the
// skill, inside the spec's length bound, a version on every skill, and body references that
// resolve. The reference validator only ships as a Python package, so it lives in .venv.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Optional root argument: the tree whose skills are validated (default: this repo, behaviour
// unchanged). The validator binary stays the repo's own .venv — it is the checker's asset, not
// part of the tree under test.
const ROOT = process.argv[2] || '.';
const thirdParty = readFileSync(join(ROOT, 'THIRD-PARTY.md'), 'utf8');

const BIN = '.venv/bin/agentskills';
const SKILLS = join(ROOT, '.agents/skills');

if (!existsSync(BIN)) {
  console.error(`missing ${BIN}`);
  console.error('run: python3 -m venv .venv && .venv/bin/pip install skills-ref');
  process.exit(1);
}

// The description ceiling is a number, so it lives in rulesets/thresholds.json like every other
// number the gate enforces. A missing block is a hard failure, never a silent "any length passes".
const thresholdsPath = join(ROOT, 'rulesets/thresholds.json');
let thresholds;
try {
  thresholds = JSON.parse(readFileSync(thresholdsPath, 'utf8'));
} catch (err) {
  console.error(`✖ ${thresholdsPath} is not readable JSON: ${err.message}`);
  process.exit(1);
}
if (!thresholds.skills || typeof thresholds.skills.descriptionMaxChars !== 'number') {
  console.error(`no "skills" block in ${thresholdsPath} — without a description ceiling the check cannot fail honestly`);
  process.exit(1);
}
const DESCRIPTION_MAX = thresholds.skills.descriptionMaxChars;

const skills = readdirSync(SKILLS).filter((name) => statSync(join(SKILLS, name)).isDirectory());

if (skills.length === 0) {
  console.error(`no skills in ${SKILLS}`);
  process.exit(1);
}

let failed = 0;

// Frontmatter is the block between a `---` on line 0 and the next line that is exactly `---`.
// Matching the line exactly (no trim) is what keeps a literal `---` indented inside a block
// scalar from closing the block — the previous split('---') also cut on any `---` anywhere in
// the file, including one inside a description.
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return null;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---') return { front: lines.slice(1, i), body: lines.slice(i + 1) };
  }
  return null;
}

// The description value, folded out of single-line or block-scalar (>, >-, |, |-) form.
function extractDescription(front) {
  for (let i = 0; i < front.length; i++) {
    const m = front[i].match(/^description:(.*)$/);
    if (!m) continue;
    const v = m[1].trim();
    if (/^[>|]/.test(v)) {
      const parts = [];
      for (let j = i + 1; j < front.length && (front[j] === '' || /^\s/.test(front[j])); j++) {
        parts.push(front[j].trim());
      }
      return parts.join(' ').replace(/\s+/g, ' ').trim();
    }
    return v.replace(/^["']|["']$/g, '');
  }
  return null;
}

const hasField = (front, key) => front.some((l) => new RegExp(`^\\s*${key}:`).test(l));

// The standard's trigger clause: "Start with Use when..." — "Use after/before/for" accepted for
// skills that hang off another one.
const TRIGGER = /\buse (when|whenever|for|after|before)\b/i;

// Path-shaped: a slash and a known file extension. Everything else ("Next.js", "iOS/Android",
// `next/font`, bare filenames) is prose, not a reference.
const PATH_TOKEN = /[\w@-]+(?:\/[\w@-]+)+\.(?:md|mjs|js|json|sh|css|html|ts|tsx|py|yml|yaml|txt|dot|mdx|svg)/g;

const excluded = { urls: 0, globs: 0, placeholders: 0, vendoredBodies: 0 };
let pathsChecked = 0;

for (const name of skills) {
  const dir = join(SKILLS, name);
  const file = join(dir, 'SKILL.md');
  const text = readFileSync(file, 'utf8');
  const fm = parseFrontmatter(text);
  if (!fm) {
    failed++;
    console.error(`✖ ${name} — no frontmatter block`);
    continue;
  }
  const { front, body } = fm;
  const frontText = front.join('\n');
  // `upstream:` means the skill was copied from elsewhere and owes a licence notice — unless
  // the value is `pack`, which the metadata block uses to mark an authored in-pack skill.
  // Only a real upstream value triggers the vendored requirements (LICENSE, THIRD-PARTY.md).
  const vendored = front.some(
    (l) => /^\s*upstream:/.test(l) && !/^\s*upstream:\s*pack\s*$/.test(l),
  );

  // A vendored skill must carry its own licence, or attribution is lost the moment it is copied.
  if (!/^license:/m.test(frontText)) {
    failed++;
    console.error(`✖ ${name} — no license field in frontmatter`);
  }
  const hasNotice = ['LICENSE', 'LICENSE.md', 'LICENSE-NOTICE.md'].some((f) => existsSync(join(dir, f)));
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

  // The description is the only part other agents see before loading; it must state when to use
  // the skill and stay inside the spec's length bound.
  const description = extractDescription(front);
  if (description === null) {
    failed++;
    console.error(`✖ ${name} — no description field in frontmatter`);
  } else {
    if (description.length > DESCRIPTION_MAX) {
      failed++;
      console.error(`✖ ${name} — description is ${description.length} chars, over the ${DESCRIPTION_MAX}-char ceiling in ${thresholdsPath}`);
    }
    if (!vendored && !TRIGGER.test(description)) {
      failed++;
      console.error(`✖ ${name} — description has no "Use when/Use for" trigger clause`);
    }
  }

  if (!hasField(front, 'version')) {
    failed++;
    console.error(`✖ ${name} — no version in frontmatter`);
  }

  // Body references: path-shaped strings must resolve, skill-relative or repo-relative. Checked
  // for our own skills only — a vendored body is upstream property, and its references into the
  // upstream repo (an unvendored sibling skill, an upstream script) are recorded drift, not
  // prose we may rewrite.
  if (!vendored) {
    const withoutUrls = body.join('\n').replace(/https?:\/\/\S*/g, () => (excluded.urls++, ' '));
    const tokens = [...withoutUrls.matchAll(PATH_TOKEN)]
      .map((m) => m[0])
      .filter((t) => {
        if (t.includes('*')) return (excluded.globs++, false);
        if (/^(path|your)\//.test(t)) return (excluded.placeholders++, false);
        return true;
      });
    for (const token of new Set(tokens)) {
      pathsChecked++;
      const candidates = [resolve(dir, token), resolve(ROOT, token)];
      if (token.startsWith('skills/')) candidates.push(resolve(ROOT, '.agents', token));
      if (!candidates.some((c) => existsSync(c))) {
        failed++;
        console.error(`✖ ${name} — dangling path reference: ${token}`);
      }
    }
  } else {
    excluded.vendoredBodies++;
  }
}

for (const name of skills) {
  const dir = join(SKILLS, name);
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

const note = `path scan: ${pathsChecked} reference(s) resolved in the non-vendored bodies; excluded ${excluded.urls} URL(s), ${excluded.globs} glob(s), ${excluded.placeholders} placeholder(s), and ${excluded.vendoredBodies} vendored bod(y/ies) whose upstream references are recorded, not rewritten`;
console.log(note);

if (failed) {
  console.error(`\n${failed} of ${skills.length} skill(s) failed the Agent Skills spec.`);
  process.exit(1);
}

console.log(`\n${skills.length} skill(s) valid.`);
