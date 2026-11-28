/**
 * Pause & Vibe - Enterprise Security & Authentication Module
 * Implements scrypt password hashing, timing-safe verification,
 * session management, role-based access control, and rate limiting.
 */

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db, hashPassword } from './db.js';

// Configuration
const SESSION_DURATION_HOURS = 24;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MINUTES = 15;

/**
 * Verify user password using bcrypt or constant-time scrypt comparison
 */
export function verifyPassword(password, salt, storedHash) {
  try {
    // 1. If stored hash is bcrypt format ($2a$ or $2b$), use bcrypt verification
    if (storedHash && (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$'))) {
      return bcrypt.compareSync(password, storedHash);
    }

    // 2. Fallback to scrypt for legacy or existing accounts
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
export function isRateLimited(username, ipAddress) {
  const windowTime = new Date(Date.now() - LOCKOUT_WINDOW_MINUTES * 60 * 1000).toISOString();
  
  const stmt = db.prepare(`
    SELECT COUNT(*) as failedCount 
    FROM login_attempts 
    WHERE (username = ? OR ip_address = ?) 
      AND success = 0 
      AND attempted_at >= ?
  `);
  
  const result = stmt.get(username, ipAddress, windowTime);
  return result && result.failedCount >= MAX_LOGIN_ATTEMPTS;
}

/**
 * Record a login attempt
 */
export function recordLoginAttempt(username, ipAddress, success) {
  const stmt = db.prepare(`
    INSERT INTO login_attempts (username, ip_address, success)
    VALUES (?, ?, ?)
  `);
  stmt.run(username, ipAddress, success ? 1 : 0);
}

/**
 * Create a secure authenticated session
 */
export function createSession(user, req) {
  const sessionId = crypto.randomUUID();
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + SESSION_DURATION_HOURS * 60 * 60 * 1000).toISOString();
  
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

  const stmt = db.prepare(`
    INSERT INTO sessions (id, user_id, role, token_hash, expires_at, user_agent, ip_address)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(sessionId, user.id, user.role, tokenHash, expiresAt, userAgent, ipAddress);

  // Update user last login
  db.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);

  // Record audit log
  logAuditEvent(user.id, user.username, 'LOGIN', 'AUTH', `Authenticated successfully from IP ${ipAddress}`, ipAddress);

  return {
    sessionId,
    token, // Sent to client as Bearer token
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
export function validateSession(req) {
  const authHeader = req.headers['authorization'];
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.headers['cookie']) {
    // Check for pv_admin_token cookie
    const cookies = Object.fromEntries(
      req.headers['cookie'].split(';').map(c => {
        const [k, ...v] = c.trim().split('=');
        return [k, decodeURIComponent(v.join('='))];
      })
    );
    token = cookies['pv_admin_token'];
  }

  if (!token) return null;

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    SELECT s.id as session_id, s.role, s.expires_at, u.id as user_id, u.username, u.email, u.full_name, u.status
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token_hash = ? AND s.expires_at > ? AND u.status = 'active'
  `);

  const session = stmt.get(tokenHash, now);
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
export function destroySession(sessionId, userId, username, ip) {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
  logAuditEvent(userId, username, 'LOGOUT', 'AUTH', 'Session destroyed / user logged out', ip);
}

/**
 * Audit Logging Helper
 */
export function logAuditEvent(userId, username, action, module, details, ipAddress = '127.0.0.1') {
  try {
    const stmt = db.prepare(`
      INSERT INTO audit_logs (user_id, username, action, module, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(userId || null, username || 'anonymous', action, module, details, ipAddress);
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
