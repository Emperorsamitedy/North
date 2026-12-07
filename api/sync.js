/* NORTH workspace sync.
 *
 *   GET  /api/sync            -> { version, updatedAt, doc }   (version 0 = nothing stored yet)
 *   POST /api/sync            -> { baseVersion, doc }
 *                                 202 + the stored copy when baseVersion is stale,
 *                                 so the client can merge and try again.
 *
 * The stored value is "<version>\n<json>" so the compare-and-set script can read
 * the version without needing cjson in the Redis Lua sandbox.
 *
 * Required environment variables, on top of the sign-in ones:
 *   KV_REST_API_URL / KV_REST_API_TOKEN            (Vercel marketplace Upstash), or
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 */
const lib = require('./_lib.js');

const MAX_BYTES = 900 * 1024;

/* Writes only if the stored version still matches the one the client built on.
 * Returns "OK" on success, or the stored value when it has moved on. */
const CAS = `
local cur = redis.call('GET', KEYS[1])
if cur then
  local v = string.match(cur, '^(%d+)')
  if v ~= ARGV[1] then return cur end
end
redis.call('SET', KEYS[1], ARGV[2])
return 'OK'
`;

function splitStored(raw) {
  if (typeof raw !== 'string' || !raw) return { version: 0, updatedAt: 0, doc: null };
  const nl = raw.indexOf('\n');
  if (nl < 0) return { version: 0, updatedAt: 0, doc: null };
  const version = parseInt(raw.slice(0, nl), 10) || 0;
  try {
    const body = JSON.parse(raw.slice(nl + 1));
    return { version, updatedAt: body.updatedAt || 0, doc: body.doc ?? null };
  } catch (e) {
    return { version, updatedAt: 0, doc: null };
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!lib.configured()) {
    return res.status(503).json({ ok: false, error: 'not-configured',
      message: 'This deployment has no sign-in configured, so there is nothing to sync to.' });
  }
  if (!lib.redisConfig()) {
    return res.status(503).json({ ok: false, error: 'no-store',
      message: 'No sync store is connected. Add an Upstash Redis integration in Vercel — see DEPLOY.md.' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  req.body = body = body || {};

  const secret = process.env.NORTH_AUTH_SECRET;
  const session = lib.sessionFrom(req, secret);
  if (!session) return res.status(401).json({ ok: false, error: 'auth', message: 'Sign in again to sync.' });

  const key = lib.workspaceKey(session.email, secret);

  try {
    if (req.method === 'GET') {
      const stored = splitStored(await lib.redis(['GET', key]));
      return res.status(200).json({ ok: true, ...stored });
    }

    if (req.method === 'POST') {
      const baseVersion = Math.max(0, parseInt(body.baseVersion, 10) || 0);
      if (!body.doc || typeof body.doc !== 'object') {
        return res.status(400).json({ ok: false, error: 'doc', message: 'No workspace was sent.' });
      }
      const payload = JSON.stringify({ updatedAt: Date.now(), doc: body.doc });
      if (Buffer.byteLength(payload, 'utf8') > MAX_BYTES) {
        return res.status(413).json({ ok: false, error: 'too-large',
          message: 'This workspace is too large to sync. Export a backup and remove older entries.' });
      }
      const next = baseVersion + 1;
      const result = await lib.redis(['EVAL', CAS, '1', key, String(baseVersion), `${next}\n${payload}`]);

      if (result === 'OK') {
        return res.status(200).json({ ok: true, version: next, updatedAt: JSON.parse(payload).updatedAt });
      }
      /* Someone else wrote first. Hand back what is stored so the client can merge. */
      const stored = splitStored(result);
      return res.status(202).json({ ok: false, error: 'conflict', ...stored });
    }

    return res.status(405).json({ ok: false, error: 'method' });
  } catch (err) {
    console.error('NORTH sync failed:', err.message);
    const store = err.code === 'store';
    return res.status(store ? 502 : 500).json({ ok: false, error: store ? 'store' : 'server',
      message: store ? 'The sync store could not be reached.' : 'Sync failed.' });
  }
};
