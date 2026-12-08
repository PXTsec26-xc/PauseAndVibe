/**
 * Pause & Vibe - Non-Destructive SQLite -> Turso (libSQL) Migration Utility
 *
 * Default behavior is DRY-RUN (reads local SQLite read-only and previews counts).
 * Pass `--execute` ONLY after creating a verified backup and configuring
 * TURSO_DATABASE_URL + TURSO_AUTH_TOKEN in your environment.
 *
 * Preserves existing users (id, password_hash, salt, role, status), sessions,
 * contact_messages, testimonials, content_entries, system_settings, audit_logs,
 * and login_attempts while explicitly excluding legacy `audio_tracks`.
 */

const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const TABLES_TO_MIGRATE = [
  {
    name: 'users',
    columns: ['id', 'username', 'email', 'password_hash', 'salt', 'role', 'status', 'full_name', 'created_at', 'last_login_at'],
    conflictTarget: '(id)'
  },
  {
    name: 'sessions',
    columns: ['id', 'user_id', 'role', 'token_hash', 'expires_at', 'created_at', 'user_agent', 'ip_address'],
    conflictTarget: '(id)'
  },
  {
    name: 'contact_messages',
    columns: ['id', 'name', 'email', 'phone', 'service', 'session_type', 'message', 'status', 'notes', 'created_at'],
    conflictTarget: '(id)'
  },
  {
    name: 'testimonials',
    columns: ['id', 'name', 'role', 'service', 'review', 'status', 'is_published', 'created_at'],
    conflictTarget: '(id)'
  },
  {
    name: 'content_entries',
    columns: ['id', 'title', 'slug', 'category', 'excerpt', 'content', 'status', 'tags', 'author_id', 'published_at', 'created_at', 'updated_at'],
    conflictTarget: '(id)'
  },
  {
    name: 'system_settings',
    columns: ['key', 'value', 'category', 'description', 'updated_at'],
    conflictTarget: '(key)'
  },
  {
    name: 'audit_logs',
    columns: ['id', 'user_id', 'username', 'action', 'module', 'details', 'ip_address', 'created_at'],
    conflictTarget: '(id)'
  },
  {
    name: 'login_attempts',
    columns: ['id', 'username', 'ip_address', 'success', 'attempted_at'],
    conflictTarget: '(id)'
  }
];

async function runMigration() {
  const executeFlag = process.argv.includes('--execute');
  const dbPath = path.resolve(process.env.DB_PATH || 'data/pause_and_vibe.db');

  if (!fs.existsSync(dbPath)) {
    console.error(`[MIGRATE] Source SQLite database not found at: ${dbPath}`);
    process.exit(1);
  }

  const sqlite = new DatabaseSync(dbPath, { readOnly: true });
  console.log('================================================================');
  console.log(`  PAUSE & VIBE | SQLITE -> TURSO MIGRATION (${executeFlag ? 'EXECUTE' : 'DRY-RUN'})`);
  console.log('================================================================');
  console.log(`Source SQLite (read-only): ${dbPath}\n`);

  const counts = {};
  for (const table of TABLES_TO_MIGRATE) {
    const row = sqlite.prepare(`SELECT COUNT(*) as count FROM "${table.name}"`).get();
    counts[table.name] = row.count;
    console.log(`  [SOURCE] ${table.name.padEnd(18)} -> ${row.count} row(s)`);
  }
  console.log('  [SKIPPED] audio_tracks       -> intentionally excluded (Sound Library removed)\n');

  if (!executeFlag) {
    console.log('[DRY-RUN] No external writes performed. Pass --execute with TURSO_DATABASE_URL & TURSO_AUTH_TOKEN to migrate.');
    sqlite.close();
    return;
  }

  const url = process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN && process.env.TURSO_AUTH_TOKEN.trim();
  if (!url || (!url.startsWith('file:') && !authToken)) {
    console.error('[MIGRATE] Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN.');
    sqlite.close();
    process.exit(1);
  }

  const parsedTarget = new URL(url.replace(/^libsql:\/\//i, 'https://'));
  const targetHost = parsedTarget.hostname;
  const expectedHost = process.env.EXPECTED_TURSO_HOST || 'pause-and-vibe-staging-pxtsec26-xc.aws-ap-south-1.turso.io';
  if (!url.startsWith('file:') && targetHost !== expectedHost) {
    console.error(`[MIGRATE_ABORT] Target hostname "${targetHost}" does not match expected staging hostname "${expectedHost}".`);
    sqlite.close();
    process.exit(1);
  }

  console.log(`[TARGET] Verified hostname: ${targetHost} (auth token hidden)\n`);

  const { createClient } = await import('@libsql/client');
  const { ensureSchemaOnly, verifyDatabaseConnectivity } = await import('../server/db.js');
  await ensureSchemaOnly({ allowExplicitInit: true });

  const client = createClient({ url, authToken });

  for (const table of TABLES_TO_MIGRATE) {
    const colList = table.columns.join(', ');
    const placeholders = table.columns.map(() => '?').join(', ');
    const rows = sqlite.prepare(`SELECT ${colList} FROM "${table.name}"`).all();

    if (rows.length === 0) {
      console.log(`  [TARGET] ${table.name}: 0 rows to copy.`);
      continue;
    }

    const sql = `INSERT INTO "${table.name}" (${colList}) VALUES (${placeholders}) ON CONFLICT ${table.conflictTarget} DO NOTHING`;
    const stmts = rows.map((row) => ({
      sql,
      args: table.columns.map((c) => (row[c] === undefined ? null : row[c]))
    }));

    await client.batch(stmts, 'write');
    const targetRes = await client.execute(`SELECT COUNT(*) as count FROM "${table.name}"`);
    const targetCount = Number(targetRes.rows?.[0]?.count ?? 0);
    console.log(`  [TARGET] ${table.name}: source=${rows.length}, target=${targetCount}`);
  }

  // Safely sync sqlite_sequence without invalid ON CONFLICT(name) on unindexed sqlite_sequence table
  for (const table of TABLES_TO_MIGRATE.filter((t) => t.columns[0] === 'id')) {
    const maxRow = sqlite.prepare(`SELECT COALESCE(MAX(id), 0) as maxId FROM "${table.name}"`).get();
    if (maxRow.maxId > 0) {
      const existingSeq = await client.execute({
        sql: 'SELECT seq FROM sqlite_sequence WHERE name = ?',
        args: [table.name]
      });
      if (existingSeq.rows && existingSeq.rows.length > 0) {
        await client.execute({
          sql: 'UPDATE sqlite_sequence SET seq = MAX(seq, ?) WHERE name = ?',
          args: [maxRow.maxId, table.name]
        });
      } else {
        await client.execute({
          sql: 'INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)',
          args: [table.name, maxRow.maxId]
        });
      }
    }
  }

  sqlite.close();
  if (typeof client.close === 'function') {
    client.close();
  }
  const connectivity = await verifyDatabaseConnectivity();
  const { closeDatabaseClients } = await import('../server/db.js');
  await closeDatabaseClients();
  console.log(`[VERIFY] Connectivity: ${connectivity.connected ? 'OK' : 'FAILED'} | Schema ready: ${connectivity.schemaReady}`);
  console.log('\n[MIGRATE] Completed non-destructive migration with row-count check.');
}

runMigration().catch((err) => {
  console.error('[MIGRATE_ERROR]', err?.message || 'Migration failed');
  process.exit(1);
});
