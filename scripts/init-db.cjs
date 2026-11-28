/**
 * Pause & Vibe - Database Initialization Runner
 * Idempotently initializes SQLite tables and seeds initial administrative data.
 */

const fs = require('fs');
const path = require('path');

async function main() {
  console.log('[INIT_DB] Initializing Pause & Vibe database...');
  await import('../server/db.js');
  console.log('[INIT_DB] Database initialization complete.');
}

main().catch(err => {
  console.error('[INIT_DB_ERROR]', err);
  process.exit(1);
});
