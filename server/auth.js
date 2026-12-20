import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const COOKIE = 'kp_admin';
const MAX_AGE_SECONDS = 60 * 60 * 8;

const configError = (msg) => Object.assign(new Error(msg), { status: 500, expose: true });
const digest = (v) => crypto.createHash('sha256').update(String(v)).digest();
const same = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw configError('JWT_SECRET is not configured on the server');
  return s;
}

export function checkCredentials(username, password) {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) throw configError('ADMIN_USERNAME and ADMIN_PASSWORD are not configured on the server');
  const okUser = same(username ?? '', u);
  const okPass = same(password ?? '', p);
  return okUser && okPass;
}

export function issueSession(res) {
  const token = jwt.sign({ role: 'admin' }, secret(), { expiresIn: MAX_AGE_SECONDS });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
    maxAge: MAX_AGE_SECONDS * 1000,
    path: '/',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

export function isAdmin(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return false;
  try {
    jwt.verify(token, secret());
    return true;
  } catch {
    return false;
  }
}

export function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Admin login required' });
  next();
}
