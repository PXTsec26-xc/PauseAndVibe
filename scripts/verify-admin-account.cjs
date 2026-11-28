/**
 * Pause & Vibe - Minimal Read-Only User Account Audit
 * Returns only non-sensitive account metadata:
 * - User ID
 * - Username
 * - Role
 * - Status
 * - Whether a password hash exists (boolean true/false)
 * 
 * STRICT ZERO-EXPOSURE:
 * Does NOT select, retrieve, or display password hashes, salts, or session tokens.
 * Performs zero database writes, deletes, or mutations.
 */

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.resolve('data/pause_and_vibe.db');

function auditUserAccounts() {
  const db = new DatabaseSync(dbPath);

  const query = `
    SELECT 
      id, 
      username, 
      role, 
      status, 
      (password_hash IS NOT NULL AND length(password_hash) > 0) AS has_password_hash
    FROM users
    ORDER BY id ASC;
  `;

  const rows = db.prepare(query).all();

  console.log('================================================================');
  console.log('  PAUSE & VIBE | MINIMAL READ-ONLY USER REGISTRY AUDIT');
  console.log('================================================================\n');

  console.table(rows.map(r => ({
    'User ID': r.id,
    'Username': r.username,
    'Role': r.role,
    'Status': r.status,
    'Password Hash Present': r.has_password_hash === 1 ? 'true' : 'false'
  })));

  console.log('\n[SECURITY CONFIRMATION] Zero passwords, hashes, salts, or tokens retrieved.');
  console.log('[INTEGRITY CONFIRMATION] 100% read-only query. 0 bytes written to database.\n');
}

auditUserAccounts();
