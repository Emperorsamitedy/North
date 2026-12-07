/* NORTH access gate.
 *
 * A single-user sign-in by emailed code. There is no database: codes are derived
 * from an HMAC of the address and the current time window, so the server can
 * verify one without ever having stored it.
 *
 * Required environment variables
 *   NORTH_ALLOWED_EMAILS  comma-separated addresses allowed to sign in
 *   NORTH_AUTH_SECRET     a long random string (openssl rand -hex 32)
 *   RESEND_API_KEY        https://resend.com key used to deliver the code
 * Optional
 *   NORTH_MAIL_FROM       verified sender, e.g. "NORTH <north@yourdomain.com>"
 */
const crypto = require('crypto');

const CODE_TTL_MS = 10 * 60 * 1000;   // a code covers its window and the one before it
const SESSION_DAYS = 30;
const MAX_ATTEMPTS = 8;               // per address, per cold start
const attempts = new Map();

const b64url = (buf) => Buffer.from(buf).toString('base64')
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest();

function sameString(a, b) {
  const ba = Buffer.from(String(a)), bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

const normalise = (email) => String(email || '').trim().toLowerCase();

function allowed(email) {
  const list = (process.env.NORTH_ALLOWED_EMAILS || '')
    .split(',').map(normalise).filter(Boolean);
  return list.length > 0 && list.includes(normalise(email));
}

function codeFor(email, secret, windowIndex) {
  const digest = hmac(secret, `code:${normalise(email)}:${windowIndex}`);
  return String(digest.readUInt32BE(0) % 1000000).padStart(6, '0');
}

function issueSession(email, secret) {
  const payload = b64url(JSON.stringify({
    email: normalise(email),
    exp: Date.now() + SESSION_DAYS * 86400000
  }));
  return `${payload}.${b64url(hmac(secret, payload))}`;
}

function readSession(token, secret) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  if (!sameString(sig, b64url(hmac(secret, payload)))) return null;
  try {
    const data = JSON.parse(fromB64url(payload).toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    if (!allowed(data.email)) return null;
    return data;
  } catch (e) { return null; }
}

async function sendCode(email, code) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { const e = new Error('mail-not-configured'); e.code = 'mail'; throw e; }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.NORTH_MAIL_FROM || 'NORTH <onboarding@resend.dev>',
      to: [email],
      subject: `${code} is your NORTH sign-in code`,
      text: `Your NORTH sign-in code is ${code}.\n\nIt is valid for about ten minutes. `
          + `If you did not ask to sign in, you can ignore this message.`,
      html: `<div style="font:15px/1.7 -apple-system,Segoe UI,sans-serif;color:#1b211c">`
          + `<p>Your NORTH sign-in code is</p>`
          + `<p style="font:600 31px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.22em;`
          + `margin:18px 0;color:#2f3b2c">${code}</p>`
          + `<p style="color:#6a7468">Valid for about ten minutes. `
          + `If you did not ask to sign in, you can ignore this message.</p></div>`
    })
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    const e = new Error(`resend ${res.status} ${detail.slice(0, 300)}`);
    e.code = 'mail';
    throw e;
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.NORTH_AUTH_SECRET;

  const action = (req.query && req.query.action) || '';
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};

  if (!secret || !(process.env.NORTH_ALLOWED_EMAILS || '').trim()) {
    return res.status(503).json({
      ok: false,
      error: 'not-configured',
      message: 'This deployment has no sign-in configured. Set NORTH_ALLOWED_EMAILS and NORTH_AUTH_SECRET.'
    });
  }

  if (action === 'session') {
    const data = readSession(body.token, secret);
    return res.status(data ? 200 : 401).json(data ? { ok: true, email: data.email } : { ok: false });
  }

  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

  if (action === 'request') {
    const email = normalise(body.email);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'email', message: 'That does not look like an email address.' });
    }
    if (!allowed(email)) {
      return res.status(403).json({ ok: false, error: 'not-allowed',
        message: 'That address is not registered for this workspace.' });
    }
    const n = (attempts.get(email) || 0) + 1;
    attempts.set(email, n);
    if (n > MAX_ATTEMPTS) {
      return res.status(429).json({ ok: false, error: 'rate', message: 'Too many codes requested. Try again in a few minutes.' });
    }
    const code = codeFor(email, secret, Math.floor(Date.now() / CODE_TTL_MS));
    try {
      await sendCode(email, code);
    } catch (err) {
      console.error('NORTH mail failed:', err.message);
      return res.status(502).json({ ok: false, error: 'mail',
        message: 'The code could not be sent. Check RESEND_API_KEY and the sender address.' });
    }
    return res.status(200).json({ ok: true });
  }

  if (action === 'verify') {
    const email = normalise(body.email);
    const given = String(body.code || '').replace(/\D/g, '');
    if (!allowed(email) || given.length !== 6) {
      return res.status(400).json({ ok: false, error: 'code', message: 'That code is not right.' });
    }
    const now = Math.floor(Date.now() / CODE_TTL_MS);
    const good = sameString(given, codeFor(email, secret, now))
              || sameString(given, codeFor(email, secret, now - 1));
    if (!good) {
      return res.status(401).json({ ok: false, error: 'code', message: 'That code is not right, or it has expired.' });
    }
    attempts.delete(email);
    return res.status(200).json({ ok: true, token: issueSession(email, secret), email });
  }

  return res.status(400).json({ ok: false, error: 'action' });
};
