#!/usr/bin/env node
// The form sample is only a sample if it works. Boot the server, submit to it, and check the
// status codes the standards require: 200 on success, 422 with field errors, 429 when limited.

import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SERVER = join(HERE, '..', 'samples', 'form', 'server.js');
const LOG = join(HERE, '..', 'samples', 'form', 'submissions.log');
const PORT = 3417;

if (existsSync(LOG)) rmSync(LOG);

const child = spawn('node', [SERVER], { env: { ...process.env, PORT: String(PORT) }, stdio: ['ignore', 'pipe', 'pipe'] });

const ready = new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('server did not start in 5s')), 5000);
  child.stdout.on('data', (chunk) => {
    if (chunk.toString().includes('running at')) {
      clearTimeout(timer);
      resolve();
    }
  });
  child.on('error', reject);
});

const post = (body) =>
  fetch(`http://127.0.0.1:${PORT}/api/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

const findings = [];
const check = (ok, label, detail) => findings.push({ ok, label, detail });

try {
  await ready;

  const valid = await post({ name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true });
  check(valid.status === 200, 'valid submission', `expected 200, got ${valid.status}`);

  const invalid = await post({ name: '', email: 'nope', message: '', consent: false });
  const invalidBody = await invalid.json().catch(() => ({}));
  check(invalid.status === 422, 'invalid submission', `expected 422, got ${invalid.status}`);
  check(
    invalidBody.errors && Object.keys(invalidBody.errors).length >= 3,
    'field errors returned',
    `expected per-field errors, got ${JSON.stringify(invalidBody)}`,
  );

  const honeypot = await post({ name: 'Bot', email: 'bot@example.com', message: 'spam', consent: true, website: 'x' });
  check(honeypot.status === 202 || honeypot.status === 200, 'honeypot accepted silently', `got ${honeypot.status}`);

  let limited = null;
  for (let i = 0; i < 8; i++) {
    const r = await post({ name: 'Ada', email: 'ada@example.com', message: 'Again', consent: true });
    if (r.status === 429) {
      limited = r.status;
      break;
    }
  }
  check(limited === 429, 'rate limiting', 'expected a 429 within eight rapid submissions');
} catch (err) {
  check(false, 'server', err.message);
} finally {
  child.kill();
  if (existsSync(LOG)) rmSync(LOG);
}

for (const f of findings) {
  if (f.ok) console.log(`✓ ${f.label}`);
  else console.error(`✖ ${f.label} — ${f.detail}`);
}

const failed = findings.filter((f) => !f.ok).length;
console.log(failed ? `\n${failed} form sample check(s) failed.` : '\nForm sample behaves.');
process.exit(failed ? 1 : 0);
