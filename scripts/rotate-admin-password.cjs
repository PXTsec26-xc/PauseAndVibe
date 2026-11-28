/**
 * Pause & Vibe - Secure Administrative Password Rotation Utility
 * 
 * ZERO-EXPOSURE PROTOCOL:
 * 1. Prompts for password via hidden interactive input (zero character echo).
 * 2. Prompts for confirmation to prevent accidental typos.
 * 3. Hashes with bcryptjs (cost factor 12).
 * 4. Updates ONLY the 'admin' account in data/pause_and_vibe.db.
 * 5. Revokes all active sessions for 'admin'.
 * 6. Logs ROTATE_PASSWORD event in audit_logs.
 * 7. Zero plaintext credentials printed or written to disk.
 */

const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve('data/pause_and_vibe.db');
const BCRYPT_ROUNDS = 12;

function getHiddenInput(promptText) {
  return new Promise((resolve) => {
    process.stdout.write(promptText);
    let input = '';
    
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.setEncoding('utf8');

      const onData = (char) => {
        if (char === '\n' || char === '\r' || char === '\u0004') {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(input);
        } else if (char === '\u0003') { // Ctrl+C
          process.exit(1);
        } else if (char === '\b' || char === '\x7f') { // Backspace
          input = input.slice(0, -1);
        } else {
          input += char;
        }
      };
      process.stdin.on('data', onData);
    } else {
      console.error('\n[ERROR] Interactive TTY required for secure hidden input.');
      process.exit(1);
    }
  });
}

async function main() {
  if (!fs.existsSync(dbPath)) {
    console.error('[ERROR] Database file data/pause_and_vibe.db was not found.');
    process.exit(1);
  }

  console.log('================================================================');
  console.log('  PAUSE & VIBE | SECURE ADMINISTRATOR PASSWORD ROTATION');
  console.log('  Security: Hidden input (no-echo) | Algorithm: bcrypt (cost=12)');
  console.log('================================================================\n');

  const pwd1 = await getHiddenInput('Enter new administrator password (hidden): ');
  if (!pwd1 || pwd1.length < 12) {
    console.error('[ERROR] Password rejected: Minimum length is 12 characters.');
    process.exit(1);
  }

  const pwd2 = await getHiddenInput('Confirm new administrator password (hidden): ');
  if (pwd1 !== pwd2) {
    console.error('[ERROR] Passwords do not match. Rotation cancelled.');
    process.exit(1);
  }

  const db = new DatabaseSync(dbPath);
  const user = db.prepare("SELECT id, username FROM users WHERE username = 'admin'").get();
  if (!user) {
    console.error('[ERROR] User "admin" not found in users table.');
    process.exit(1);
  }

  // Generate bcrypt salt and hash (cost factor 12)
  const salt = bcrypt.genSaltSync(BCRYPT_ROUNDS);
  const passwordHash = bcrypt.hashSync(pwd1, salt);

  // Atomic SQLite transaction
  db.exec('BEGIN TRANSACTION;');
  try {
    // 1. Update only the intended administrator account
    db.prepare("UPDATE users SET password_hash = ?, salt = 'bcrypt' WHERE id = ?").run(passwordHash, user.id);

    // 2. Revoke all active sessions for this administrator
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);

    // 3. Commit audit log
    db.prepare(`
      INSERT INTO audit_logs (user_id, username, action, module, details, ip_address)
      VALUES (?, ?, 'ROTATE_PASSWORD', 'SECURITY', 'Administrator password rotated with bcrypt cost=12; sessions revoked', '127.0.0.1')
    `).run(user.id, user.username);

    db.exec('COMMIT;');

    console.log('\n[SUCCESS] Administrator password rotated successfully.');
    console.log('[SECURITY] Algorithm: bcrypt (12 salt rounds, ~250ms work factor).');
    console.log('[SECURITY] All previous administrator sessions revoked.');
    console.log('[SECURITY] Security audit log recorded.');

    // Immediate in-memory verification
    const verified = bcrypt.compareSync(pwd1, passwordHash);
    if (!verified) {
      console.error('[FATAL] Verification failed: computed hash does not validate.');
      process.exit(1);
    }
    console.log('[SECURITY] Immediate authentication verification: PASSED.\n');
  } catch (err) {
    db.exec('ROLLBACK;');
    console.error('[ERROR] Transaction failed:', err.message);
    process.exit(1);
  }
}

main();
