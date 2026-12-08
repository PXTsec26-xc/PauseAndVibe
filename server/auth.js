/**
 * Pause & Vibe - Enterprise Security & Authentication Module (Async Adapter)
 * Implements bcrypt/scrypt password verification, timing-safe checks,
 * session management, role-based access control, and rate limiting.
 */

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { queryGet, execute, hashPassword } from './db.js';

const DEFAULT_SESSION_MINUTES = 24 * 60;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MINUTES = 15;

function getSessionDurationMs() {
  const configured = Number(process.env.SESSION_TIMEOUT_MINUTES);
  const minutes = Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_SESSION_MINUTES;
  return minutes * 60 * 1000;
}

export function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req?.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Verify user password using bcrypt or constant-time scrypt comparison
 */
export function verifyPassword(password, salt, storedHash) {
  try {
    if (storedHash && (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$'))) {
      return bcrypt.compareSync(password, storedHash);
    }

    if (!storedHash || !salt) return false;

    const inputHash = hashPassword(password, salt);
    const hashBuffer = Buffer.from(inputHash, 'hex');
    const storedBuffer = Buffer.from(storedHash, 'hex');

    if (hashBuffer.length !== storedBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(hashBuffer, storedBuffer);
  } catch (err) {
    console.error('Password verification error:', err);
    return false;
  }
}

/**
 * Check if username or IP is currently rate-limited due to excessive failed attempts
 */
export async function isRateLimited(username, ipAddress) {
  // Match SQLite/libSQL CURRENT_TIMESTAMP UTC format ('YYYY-MM-DD HH:MM:SS')
  const windowTime = new Date(Date.now() - LOCKOUT_WINDOW_MINUTES * 60 * 1000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19);

  const result = await queryGet(
    `SELECT COUNT(*) as failedCount
     FROM login_attempts
     WHERE (username = ? OR ip_address = ?)
       AND success = 0
       AND attempted_at >= ?`,
    [username, ipAddress, windowTime]
  );

  return Boolean(result && Number(result.failedCount) >= MAX_LOGIN_ATTEMPTS);
}

/**
 * Record a login attempt
 */
export async function recordLoginAttempt(username, ipAddress, success) {
  await execute(
    `INSERT INTO login_attempts (username, ip_address, success)
     VALUES (?, ?, ?)`,
    [username, ipAddress, success ? 1 : 0]
  );
}

/**
 * Create a secure authenticated session
 */
export async function createSession(user, req) {
  const sessionId = crypto.randomUUID();
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + getSessionDurationMs()).toISOString();

  const userAgent = req?.headers?.['user-agent'] || 'Unknown';
  const ipAddress = getClientIp(req);

  await execute(
    `INSERT INTO sessions (id, user_id, role, token_hash, expires_at, user_agent, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [sessionId, user.id, user.role, tokenHash, expiresAt, userAgent, ipAddress]
  );

  await execute('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

  await logAuditEvent(
    user.id,
    user.username,
    'LOGIN',
    'AUTH',
    `Authenticated successfully from IP ${ipAddress}`,
    ipAddress
  );

  return {
    sessionId,
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      fullName: user.full_name
    },
    expiresAt
  };
}

/**
 * Validate incoming session token from Authorization header or cookie
 */
export async function validateSession(req) {
  const authHeader = req?.headers?.['authorization'];
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req?.headers?.['cookie']) {
    const cookies = Object.fromEntries(
      req.headers['cookie'].split(';').map((c) => {
        const [k, ...v] = c.trim().split('=');
        return [k, decodeURIComponent(v.join('='))];
      })
    );
    token = cookies['pv_admin_token'];
  }

  if (!token) return null;

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const now = new Date().toISOString();

  const session = await queryGet(
    `SELECT s.id as session_id, s.role, s.expires_at, u.id as user_id, u.username, u.email, u.full_name, u.status
     FROM sessions s
     JOIN users u ON s.user_id = u.id
     WHERE s.token_hash = ? AND s.expires_at > ? AND u.status = 'active'`,
    [tokenHash, now]
  );

  if (!session) return null;

  return {
    sessionId: session.session_id,
    userId: session.user_id,
    username: session.username,
    email: session.email,
    fullName: session.full_name,
    role: session.role
  };
}

/**
 * Terminate a session
 */
export async function destroySession(sessionId, userId, username, ip) {
  await execute('DELETE FROM sessions WHERE id = ?', [sessionId]);
  await logAuditEvent(userId, username, 'LOGOUT', 'AUTH', 'Session destroyed / user logged out', ip);
}

/**
 * Audit Logging Helper
 */
export async function logAuditEvent(userId, username, action, module, details, ipAddress = '127.0.0.1') {
  try {
    await execute(
      `INSERT INTO audit_logs (user_id, username, action, module, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId || null, username || 'anonymous', action, module, details, ipAddress]
    );
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
