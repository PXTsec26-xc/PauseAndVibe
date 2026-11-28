/**
 * Pause & Vibe - Offline Administrator Password Recovery Utility
 * 
 * Used for break-glass recovery when the administrator password is forgotten.
 * Requires direct filesystem access to the server/database.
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
        } else if (char === '\u0003') {
          process.exit(1);
        } else if (char === '\b' || char === '\x7f') {
          input = input.slice(0, -1);
        } else {
          input += char;
        }
      };
      process.stdin.on('data', onData);
    } else {
      console.error('\n[ERROR] Interactive TTY required for recovery.');
      process.exit(1);
    }
  });
}

async function recover() {
  if (!fs.existsSync(dbPath)) {
    console.error('[ERROR] Database file not found.');
    process.exit(1);
  }

  console.log('================================================================');
  console.log('  PAUSE & VIBE | OFFLINE EMERGENCY PASSWORD RECOVERY');
  console.log('================================================================\n');

  const newPwd = await getHiddenInput('Enter RECOVERY administrator password (hidden): ');
  if (!newPwd || newPwd.length < 12) {
    console.error('[ERROR] Password must be at least 12 characters.');
    process.exit(1);
  }

  const confirmPwd = await getHiddenInput('Confirm RECOVERY administrator password (hidden): ');
  if (newPwd !== confirmPwd) {
    console.error('[ERROR] Passwords do not match. Recovery cancelled.');
    process.exit(1);
  }

  const db = new DatabaseSync(dbPath);
  const user = db.prepare("SELECT id, username FROM users WHERE username = 'admin'").get();
  if (!user) {
    console.error('[ERROR] Administrator user account not found.');
    process.exit(1);
  }

  const salt = bcrypt.genSaltSync(BCRYPT_ROUNDS);
  const hash = bcrypt.hashSync(newPwd, salt);

  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare("UPDATE users SET password_hash = ?, salt = 'bcrypt' WHERE id = ?").run(hash, user.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    db.prepare(`
      INSERT INTO audit_logs (user_id, username, action, module, details, ip_address)
      VALUES (?, ?, 'RECOVER_PASSWORD', 'SECURITY', 'Password recovered via offline CLI tool', '127.0.0.1')
    `).run(user.id, user.username);
    db.exec('COMMIT;');

    console.log('\n[SUCCESS] Administrator password recovered successfully.');
    console.log('[SECURITY] All active sessions revoked.');
  } catch (err) {
    db.exec('ROLLBACK;');
    console.error('[ERROR] Recovery failed:', err.message);
  }
}

recover();
