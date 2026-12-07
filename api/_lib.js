/* Shared helpers for the NORTH serverless endpoints. A leading underscore keeps
 * this file out of Vercel's route table. */
const crypto = require('crypto');

const SESSION_DAYS = 30;

const b64url = (buf) => Buffer.from(buf).toString('base64')
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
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

/* The bearer token, from the Authorization header or the request body. */
function sessionFrom(req, secret) {
  const header = String(req.headers?.authorization || '');
  const token = header.toLowerCase().startsWith('bearer ')
    ? header.slice(7).trim()
    : (req.body && req.body.token);
  return readSession(token, secret);
}

function configured() {
  return !!process.env.NORTH_AUTH_SECRET && !!(process.env.NORTH_ALLOWED_EMAILS || '').trim();
}

/* Upstash Redis over its REST API, as provisioned by the Vercel marketplace
 * integration (KV_REST_API_*) or by Upstash directly (UPSTASH_REDIS_REST_*). */
function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

async function redis(command) {
  const cfg = redisConfig();
  if (!cfg) { const e = new Error('store-not-configured'); e.code = 'store'; throw e; }
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command)
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch (e) {
    const err = new Error(`store returned non-JSON (${res.status})`); err.code = 'store'; throw err;
  }
  if (!res.ok || data.error) {
    const err = new Error(data.error || `store error ${res.status}`); err.code = 'store'; throw err;
  }
  return data.result;
}

/* One workspace per address. The key is hashed so the address itself is not
 * sitting in plain text as a key name in the store. */
const workspaceKey = (email, secret) =>
  'north:ws:' + hmac(secret, 'key:' + normalise(email)).toString('hex').slice(0, 32);

module.exports = {
  SESSION_DAYS, b64url, fromB64url, hmac, sameString, normalise,
  allowed, issueSession, readSession, sessionFrom, configured,
  redis, redisConfig, workspaceKey
};
