import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import env from './config/env.js';
import { query } from './config/db.js';

/*
 * One admin account (ADMIN_EMAIL). Its password is ADMIN_PASSWORD until it is changed in
 * Settings, after which a scrypt hash in the settings table is used instead.
 * Login tokens: base64url(payload).HMAC-SHA256 signature. Stateless, so they survive restarts.
 * Tokens issued before the last password change are refused.
 */

const scrypt = promisify(scryptCb);
const b64 = (buf) => Buffer.from(buf).toString('base64url');
const sign = (data) => createHmac('sha256', env.adminSessionSecret).update(data).digest('base64url');

const safeEqual = (a, b) => {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
};

export const loginConfigured = () => Boolean(env.adminEmail && env.adminSessionSecret.length >= 32 && env.adminPassword);

/* ── Password ─────────────────────────────────────────────── */

async function getPasswordRecord() {
  const { rows } = await query("select value from settings where key = 'admin_password'");
  return rows[0]?.value || null;
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${b64(salt)}$${b64(key)}`;
}

async function verifyHash(password, stored) {
  const [, saltB64, keyB64] = String(stored).split('$');
  if (!saltB64 || !keyB64) return false;
  const key = await scrypt(password, Buffer.from(saltB64, 'base64url'), 64);
  return timingSafeEqual(key, Buffer.from(keyB64, 'base64url'));
}

export async function checkPassword(password) {
  const record = await getPasswordRecord();
  if (record?.hash) return verifyHash(password || '', record.hash);
  return Boolean(env.adminPassword) && safeEqual(password || '', env.adminPassword);
}

export async function setPassword(password) {
  const value = { hash: await hashPassword(password), changedAt: Date.now() };
  await query(
    `insert into settings (key, value, updated_at) values ('admin_password', $1, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [JSON.stringify(value)]
  );
}

/* ── Tokens ───────────────────────────────────────────────── */

export function issueToken() {
  const expiresAt = Date.now() + env.adminSessionHours * 60 * 60 * 1000;
  const payload = b64(JSON.stringify({ sub: env.adminEmail, iat: Date.now(), exp: expiresAt }));
  return { token: `${payload}.${sign(payload)}`, expiresAt, email: env.adminEmail };
}

export async function verifyToken(token) {
  if (!loginConfigured() || typeof token !== 'string') return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.sub !== env.adminEmail || typeof session.exp !== 'number' || session.exp < Date.now()) return null;
    const record = await getPasswordRecord();
    if (record?.changedAt && !(session.iat >= record.changedAt)) return null;
    return session;
  } catch {
    return null;
  }
}

/* ── Failed-login throttling: 8 tries per 15 minutes per IP (kept in Postgres for serverless) ── */

export async function tooManyFails(ip) {
  const { rows } = await query(
    "select count from admin_login_attempts where ip = $1 and first_at > now() - interval '15 minutes'",
    [String(ip)]
  );
  return (rows[0]?.count || 0) >= 8;
}

export async function recordFail(ip) {
  await query(
    `insert into admin_login_attempts (ip, first_at, count) values ($1, now(), 1)
     on conflict (ip) do update set
       count = case when admin_login_attempts.first_at <= now() - interval '15 minutes' then 1 else admin_login_attempts.count + 1 end,
       first_at = case when admin_login_attempts.first_at <= now() - interval '15 minutes' then now() else admin_login_attempts.first_at end`,
    [String(ip)]
  );
}

export const clearFails = (ip) => query('delete from admin_login_attempts where ip = $1', [String(ip)]);

export async function login(email, password, ip) {
  if (!loginConfigured()) {
    throw Object.assign(new Error('Admin login is not set up on the server (ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET).'), { status: 503 });
  }
  if (await tooManyFails(ip)) {
    throw Object.assign(new Error('Too many failed attempts. Please wait 15 minutes and try again.'), { status: 429 });
  }
  const emailOk = safeEqual(String(email || '').trim().toLowerCase(), env.adminEmail);
  const passOk = await checkPassword(password);
  if (!emailOk || !passOk) {
    await recordFail(ip);
    throw Object.assign(new Error('Wrong email or password.'), { status: 401 });
  }
  await clearFails(ip);
  return issueToken();
}

/** Express middleware for admin-only routes. */
export async function requireAdmin(req, res, next) {
  const bearer = req.header('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  const session = bearer ? await verifyToken(bearer).catch(() => null) : null;
  if (!session) return res.status(401).json({ success: false, message: 'Your session has expired. Please sign in again.' });
  req.admin = session;
  next();
}
