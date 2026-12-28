#!/usr/bin/env node
// SPEC §6 rule 5 — "Out of scope requires an owner decision": the agent may not scope out its
// own fault; it lists it as an open blocker, and only a recorded decision by the person closes
// it. This is a checker, not prose, because prose has no enforcement power (SPEC §6).
//
// A report line that contains a scope-dodge phrase — "out of scope", "not in scope", "outside
// the scope", "left untouched", "pre-existing", "not our concern" — must carry the recorded
// decision on the same line or the line immediately after: "owner decision:" or "declined by:".
// Exit 0 when clean, 1 with the file:line list otherwise, 2 on usage or IO errors. --json is
// for machine use.
//
// With no arguments the scan defaults to tests/results/**/*.md — the report directory an audit
// or summary run writes into.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const USAGE = 'usage: node scripts/check-scope-dodges.mjs [<file.md|dir ...>] [--json]';
const DEFAULT_ROOT = 'tests/results';

const DODGE_RE = /out[- ]of[- ]scope|not in scope|outside (of )?the scope|left untouched|pre-existing|not our concern|deferred to|not addressed|won.t fix|postponed/i;
const DECISION_RE = /owner decision:|declined by:/i;
// A decision marker that carries no reference is not a recorded decision. Require a DECISIONS.md
// row number after the marker (rows are cited by number in DECISIONS.md), so an agent cannot close
// its own blocker by typing the words without pointing at a real recorded decision.
const DECISION_EVIDENCE_RE = /(owner decision|declined by)\s*[:—-]?\s*(row\s+\d+|DECISIONS\.md\s+row\s+\d+)/i;

// A dodge is a *claim about this work* — "X is out of scope", "I left it untouched". The same
// words inside a routing table, a list of quoted user phrases, a code span, or a definition are
// mentions, not claims. Without these exclusions the checker fails on any page that documents it,
// which teaches people to stop documenting the rule.
function isMention(line) {
  const quoted = /["'`][^"'`]*\b(out of scope|not in scope|inside the scope|outside the scope|left untouched|pre-existing|not our concern)\b[^"'`]*["'`]/i;
  if (quoted.test(line)) return true;                    // quoted phrase, e.g. a phrase table
  if (/^\s*\|/.test(line)) return true;                  // markdown table row
  if (/^\s*(\/\/|#|\*|>|-\s*`)/.test(line)) return true; // comment / quoted bullet
  if (/^\s*```/.test(line)) return true;                  // fence
  if (/\b(pre-existing|interrupted)-[a-z]/i.test(line)) return true; // identifier, e.g. pre-existing-failure scoping
  return false;
}

function collect(dir, out) {
  const names = readdirSync(dir).sort();
  for (const name of names) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) collect(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
}

function scan(file, text) {
  const lines = text.split(/\r?\n/);
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!DODGE_RE.test(line)) continue;
    if (isMention(line)) continue;
    // The decision may sit on the dodge line itself or on the line immediately after. A blank
    // line between is not "immediately after": the decision must be attached where a reader of
    // the report sees it, not three paragraphs later.
    const decidedOn = DECISION_EVIDENCE_RE.test(line) ? line : (lines[i + 1] !== undefined && DECISION_EVIDENCE_RE.test(lines[i + 1]) ? lines[i + 1] : null);
    const decided = Boolean(decidedOn);
    hits.push({
      file,
      line: i + 1,
      excerpt: line.trim().slice(0, 80),
      decided,
    });
  }
  return hits;
}

// ---------- run ----------

const args = process.argv.slice(2);
const json = args.includes('--json');
const informational = args.includes('--informational');
const inputs = args.filter((a) => a !== '--json' && a !== '--informational');

let defaulted = false;
if (!inputs.length) {
  inputs.push(DEFAULT_ROOT);
  defaulted = true;
}

const files = [];
for (const input of inputs) {
  let st;
  try {
    st = statSync(input);
  } catch {
    console.error(`✖ ${input}: no such file or directory`);
    process.exit(2);
  }
  if (st.isDirectory()) collect(input, files);
  else if (input.endsWith('.md')) files.push(input);
  else {
    console.error(`✖ ${input}: not an .md file or a directory`);
    console.error(USAGE);
    process.exit(2);
  }
}
files.sort();

if (!files.length) {
  if (json) {
    console.log(JSON.stringify({ ok: true, files: 0, mentions: 0, flagged: 0, violations: [] }, null, 2) + '\n');
  } else {
    console.log(`✓ scopes: no markdown report(s) under ${inputs.join(', ')} — nothing to check.`);
  }
  process.exit(0);
}

const hits = [];
for (const file of files) {
  try {
    hits.push(...scan(file, readFileSync(file, 'utf8')));
  } catch (err) {
    console.error(`✖ ${file}: not readable (${err.message})`);
    process.exit(2);
  }
}
const violations = hits.filter((h) => !h.decided);

if (json) {
  console.log(
    JSON.stringify(
      {
        ok: violations.length === 0,
        files: files.length,
        mentions: hits.length,
        flagged: violations.length,
        violations,
        hits,
      },
      null,
      2,
    ) + '\n',
  );
} else {
  for (const v of violations) {
    console.error(`${v.file}:${v.line}: scope dodge without a recorded decision — ${v.excerpt}`);
  }
  if (violations.length) {
    // Historical reports describe decisions already made; flagging them again teaches nobody
    // anything. --informational lists them without failing. A live report (the default when the
    // path is not under tests/results) still fails.
    const line = `${violations.length} of ${hits.length} scope mention(s) carry no recorded decision`;
    if (informational) console.log(`· ${line} (informational, not failing)`);
    else console.error(`\n✖ ${line} — an unowned dodge is an open blocker, not a closed one.`);
  } else {
    const note = defaulted ? ` (defaulted to ${DEFAULT_ROOT})` : '';
    console.log(`✓ scopes: ${hits.length} scope mention(s) across ${files.length} file(s), all with a recorded decision${note}.`);
  }
}

process.exit(violations.length && !informational ? 1 : 0);
