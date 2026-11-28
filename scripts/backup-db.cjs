const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dbPath = path.resolve('data/pause_and_vibe.db');
const backupDir = path.resolve('data/backup');

function getFileSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

if (fs.existsSync(dbPath)) {
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  // Uniquely timestamped filename
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(backupDir, `pause_and_vibe_backup_${timestamp}.db`);

  // 1. Exclusive copy flag prevents overwriting any existing backup file
  fs.copyFileSync(dbPath, backupFile, fs.constants.COPYFILE_EXCL);

  // 2. Verify that the backup file exists after copying
  if (!fs.existsSync(backupFile)) {
    console.error('ERROR: Backup file was not found after copy.');
    process.exit(1);
  }

  // 3. Compare original and backup file sizes
  const origSize = fs.statSync(dbPath).size;
  const backupSize = fs.statSync(backupFile).size;

  if (origSize !== backupSize) {
    console.error(`ERROR: File size mismatch: original=${origSize} bytes, backup=${backupSize} bytes`);
    process.exit(1);
  }

  // 4. SHA-256 Content Hash Verification
  const origHash = getFileSha256(dbPath);
  const backupHash = getFileSha256(backupFile);

  if (origHash === backupHash) {
    console.log(`BACKUP_VERIFIED_SUCCESS: ${backupFile}`);
    console.log(`File Size: ${backupSize} bytes`);
    console.log(`SHA-256: ${origHash}`);
  } else {
    console.error(`ERROR: SHA-256 mismatch! Original: ${origHash}, Backup: ${backupHash}`);
    process.exit(1);
  }
} else {
  console.log('NO_EXISTING_DB: data/pause_and_vibe.db does not exist yet. Safe to proceed with clean database creation.');
}
