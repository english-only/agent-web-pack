// Server for the sample form. Deliberately small and dependency-free.
//
//   node samples/form/server.js   → http://127.0.0.1:3000
//
// What it demonstrates: server-side validation that mirrors the client, honest status codes,
// a rate limit, a honeypot, and a notification written to disk rather than a hand-rolled SMTP
// client. Swap `deliver` for a provider's SDK when you have credentials; the rest is unchanged.

import { createServer } from 'node:http';
import { readFile, appendFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const LOG = join(HERE, 'submissions.log');

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

function validate(body) {
  const errors = {};
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const message = String(body.message ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const consent = body.consent === true || body.consent === 'true';

  if (!name) errors.name = 'Enter your name so we know who we are replying to.';
  else if (name.length > 200) errors.name = 'That name is longer than we can store.';

  if (!email) errors.email = 'Enter an email address so we can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'That address looks incomplete — check for a missing @ or domain.';

  if (!message) errors.message = 'Tell us briefly what you need.';
  else if (message.length > 2000) errors.message = 'Keep the message under 2000 characters.';

  if (phone.length > 40) errors.phone = 'That phone number is longer than we can store.';
  if (!consent) errors.consent = 'Tick the box so we know we can reply.';

  return { errors, data: { name, email, message, phone } };
}

function escape(value) {
  return String(value).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
}

async function deliver(data) {
  // Replace with a provider SDK. Until then the file is the honest destination.
  const body = [
    `New enquiry from ${escape(data.name)}`,
    `Time: ${new Date().toISOString()}`,
    `Email: ${escape(data.email)}`,
    `Phone: ${escape(data.phone) || '(not provided)'}`,
    '',
    escape(data.message),
    '',
  ].join('\n');
  await appendFile(LOG, `${body}\n`);
}

function json(res, status, payload) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(payload));
}

const server = createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/contact') {
    const ip = req.socket.remoteAddress || 'unknown';
    if (rateLimited(ip)) {
      return json(res, 429, { error: 'rate_limited', message: 'Too many attempts. Try again later.' });
    }

    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 20_000) {
        return json(res, 413, { error: 'too_large' });
      }
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return json(res, 400, { error: 'bad_json' });
    }

    // Honeypot: a real person never fills this, because it isn't visible.
    if (body.website) return json(res, 202, { ok: true });

    const { errors, data } = validate(body);
    if (Object.keys(errors).length) return json(res, 422, { errors });

    try {
      await deliver(data);
    } catch (err) {
      console.error('[contact] delivery failed', err);
      return json(res, 500, { error: 'delivery_failed' });
    }

    return json(res, 200, { ok: true });
  }

  const path = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const safe = path.replace(/\.\./g, '');
  try {
    const body = await readFile(join(HERE, safe));
    res.writeHead(200, { 'content-type': MIME[extname(safe)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});

server.listen(PORT, () => {
  console.log(`[sample] form running at http://127.0.0.1:${PORT}`);
  console.log('[sample] notifications are appended to samples/form/submissions.log');
});
