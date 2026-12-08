/**
 * Pause & Vibe - Dual-Mode Asynchronous Database Adapter
 * Supports:
 *   1. Production / Vercel Serverless: Turso (@libsql/client) via TURSO_DATABASE_URL + TURSO_AUTH_TOKEN
 *   2. Local Development: Node.js built-in node:sqlite (DatabaseSync WAL) at data/pause_and_vibe.db
 */

import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { createClient } from '@libsql/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let tursoClient = null;
let localSqlite = null;
let activeDbPath = null;

export const REQUIRED_TABLES = [
  'users',
  'sessions',
  'contact_messages',
  'testimonials',
  'content_entries',
  'system_settings',
  'audit_logs',
  'login_attempts'
];

export function isRemoteDb() {
  return Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL.trim());
}

export function getDatabaseMode() {
  return isRemoteDb() ? 'Connected (Turso libSQL)' : 'Connected (SQLite WAL)';
}

export function isSchemaMissingError(err) {
  const msg = [err?.message, err?.cause?.message, err?.code].filter(Boolean).join(' ');
  return /no such table/i.test(msg) || /SQLITE_ERROR.*no such table/i.test(msg);
}

function normalizeArgs(params = []) {
  return params.map((value) => (value === undefined ? null : value));
}

function normalizeRow(row) {
  if (!row || typeof row !== 'object') return row;
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    normalized[key] = typeof value === 'bigint' ? Number(value) : value;
  }
  return normalized;
}

async function getDriver() {
  if (isRemoteDb()) {
    if (!tursoClient) {
      const url = process.env.TURSO_DATABASE_URL.trim();
      const authToken = process.env.TURSO_AUTH_TOKEN ? process.env.TURSO_AUTH_TOKEN.trim() : undefined;
      tursoClient = createClient({ url, authToken });
    }
    return { type: 'turso', client: tursoClient };
  }

  const configuredPath = process.env.DB_PATH && process.env.DB_PATH.trim();
  const dbPath = configuredPath
    ? path.resolve(configuredPath)
    : path.resolve(__dirname, '../data/pause_and_vibe.db');

  if (!localSqlite || activeDbPath !== dbPath) {
    if (localSqlite) {
      try {
        localSqlite.close();
      } catch {
        // Ignore close errors when switching test DB paths
      }
      localSqlite = null;
    }
    const { DatabaseSync } = await import('node:sqlite');
    const dataDir = path.dirname(dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    localSqlite = new DatabaseSync(dbPath);
    localSqlite.exec('PRAGMA journal_mode = WAL;');
    localSqlite.exec('PRAGMA foreign_keys = ON;');
    activeDbPath = dbPath;
  }

  return { type: 'sqlite', client: localSqlite };
}

export function getLocalSqlite() {
  return localSqlite;
}

export async function closeDatabaseClients() {
  if (localSqlite) {
    try {
      localSqlite.close();
    } catch {
      // Ignore close errors during cleanup
    }
    localSqlite = null;
    activeDbPath = null;
  }
  if (tursoClient) {
    try {
      if (typeof tursoClient.close === 'function') {
        tursoClient.close();
      }
    } catch {
      // Ignore close errors during cleanup
    }
    tursoClient = null;
  }
}

/**
 * Minimal read-only database connectivity & schema presence verification.
 * Executes zero DDL, zero seed writes, and zero data mutations.
 */
export async function verifyDatabaseConnectivity() {
  const probe = await queryGet('SELECT 1 AS ok');
  const tableRows = await queryAll(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
  );
  const existingTables = new Set(tableRows.map((r) => r.name));
  const missingTables = REQUIRED_TABLES.filter((tableName) => !existingTables.has(tableName));

  return {
    connected: Number(probe?.ok) === 1,
    mode: getDatabaseMode(),
    schemaReady: missingTables.length === 0,
    missingTables
  };
}

export async function queryAll(sql, params = []) {
  const driver = await getDriver();
  const args = normalizeArgs(params);
  if (driver.type === 'turso') {
    const res = await driver.client.execute({ sql, args });
    return (res.rows || []).map(normalizeRow);
  }
  const rows = driver.client.prepare(sql).all(...args);
  return rows.map(normalizeRow);
}

export async function queryGet(sql, params = []) {
  const driver = await getDriver();
  const args = normalizeArgs(params);
  if (driver.type === 'turso') {
    const res = await driver.client.execute({ sql, args });
    const row = res.rows && res.rows[0];
    return row ? normalizeRow(row) : undefined;
  }
  const row = driver.client.prepare(sql).get(...args);
  return row ? normalizeRow(row) : undefined;
}

export async function execute(sql, params = []) {
  const driver = await getDriver();
  const args = normalizeArgs(params);
  if (driver.type === 'turso') {
    const res = await driver.client.execute({ sql, args });
    return {
      lastInsertRowid: res.lastInsertRowid != null ? Number(res.lastInsertRowid) : null,
      changes: res.rowsAffected ?? 0
    };
  }
  const res = driver.client.prepare(sql).run(...args);
  return {
    lastInsertRowid: res.lastInsertRowid != null ? Number(res.lastInsertRowid) : null,
    changes: res.changes ?? 0
  };
}

/**
 * Legacy scrypt hash helper (retained to verify existing legacy accounts)
 */
export function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

/**
 * Modern adaptive password hashing using bcrypt cost 12
 */
export function hashPasswordBcrypt(password) {
  return bcrypt.hashSync(password, 12);
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    status TEXT NOT NULL DEFAULT 'active',
    full_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login_at DATETIME
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_agent TEXT,
    ip_address TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    service TEXT NOT NULL,
    session_type TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'Studio Community Seeker',
    service TEXT NOT NULL,
    review TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'approved',
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS content_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    excerpt TEXT,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    tags TEXT,
    author_id INTEGER REFERENCES users(id),
    published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    username TEXT,
    action TEXT NOT NULL,
    module TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    ip_address TEXT,
    success INTEGER NOT NULL,
    attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`
];

function assertExplicitInitialization(options, flagName, callerName) {
  const envOptIn = process.env.ALLOW_EXPLICIT_DB_INIT === 'true';
  if (!options?.[flagName] && !envOptIn) {
    throw new Error(
      `Blocked implicit ${callerName}() call. Schema creation and seed operations must be invoked explicitly via migration/init tooling, never on app startup or HTTP requests.`
    );
  }
}

export async function seedInitialData(options = {}) {
  assertExplicitInitialization(options, 'allowExplicitSeed', 'seedInitialData');
  const userCountRow = await queryGet('SELECT COUNT(*) as count FROM users');
  const userCount = Number(userCountRow?.count || 0);

  // Only bootstrap an initial super_admin if database has zero users AND env secret is supplied
  if (userCount === 0) {
    const initialPassword = process.env.INITIAL_ADMIN_PASSWORD && process.env.INITIAL_ADMIN_PASSWORD.trim();
    if (initialPassword && initialPassword.length >= 8) {
      const username = (process.env.INITIAL_ADMIN_USERNAME || 'admin').trim();
      const email = (process.env.INITIAL_ADMIN_EMAIL || 'admin@pauseandvibe.com').trim();
      const hash = hashPasswordBcrypt(initialPassword);
      await execute(
        `INSERT INTO users (username, email, password_hash, salt, role, status, full_name)
         VALUES (?, ?, ?, '', 'super_admin', 'active', 'Fatema Noorani (Studio Director)')`,
        [username, email, hash]
      );
      console.log('[Database] Bootstrapped initial super_admin account from environment variables.');
    } else {
      console.log('[Database] Users table empty; skipping default bootstrap (set INITIAL_ADMIN_PASSWORD or migrate existing data).');
    }
  }

  const msgCountRow = await queryGet('SELECT COUNT(*) as count FROM contact_messages');
  if (Number(msgCountRow?.count || 0) === 0) {
    const insertMsgSql = `
      INSERT INTO contact_messages (name, email, phone, service, session_type, message, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await execute(insertMsgSql, [
      'Priya Sharma',
      'priya.sharma@example.com',
      '+91 98201 44552',
      'Sound Healing & Acoustic Therapy',
      'In-Studio Private Sanctuary Session',
      'Looking for a private 1-on-1 sound bath session to relieve chronic tension from high-stress corporate work. Interested in Saturday morning slots.',
      'unread',
      'Preferred slot: 10:00 AM'
    ]);
    await execute(insertMsgSql, [
      'Rohan Kapoor',
      'rohan.k@example.com',
      '+91 98450 12345',
      'Chakra Alignment & Subtle Energy',
      'In-Studio Private Sanctuary Session',
      'Inquiring about chakra balancing combined with gentle breathwork. Have practiced Hatha yoga for two years.',
      'read',
      'Follow-up scheduled'
    ]);
    await execute(insertMsgSql, [
      'Meera Sen',
      'meera.sen@example.com',
      '+91 97110 99887',
      'Pregnancy Yoga / Garbha Sanskar',
      'In-Studio Private Sanctuary Session',
      'Currently in my second trimester (22 weeks). Doctor approved gentle prenatal movement. Warmly seeking Garbha Sanskar guidance with Fatema.',
      'in_progress',
      'Medical clearance confirmed'
    ]);
  }

  const testCountRow = await queryGet('SELECT COUNT(*) as count FROM testimonials');
  if (Number(testCountRow?.count || 0) === 0) {
    const insertTestSql = `
      INSERT INTO testimonials (name, role, service, review, status, is_published)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await execute(insertTestSql, [
      'Elena Vance',
      'Wellness Seeker & Student',
      'Sound Healing & Chakra Alignment',
      'Pause & Vibe completely changed my relationship with stillness. The sound healing and chakra sessions brought me a clarity I hadn\'t felt in years. Fatema\'s guidance creates an environment where you feel deeply held and genuinely heard.',
      'approved',
      1
    ]);
    await execute(insertTestSql, [
      'Aditya Desai',
      'Architect & Mindfulness Practitioner',
      'Tibetan Bowl Sound Therapy',
      'The acoustic overtone immersion helped dissolve acute sleep disruption. Stepping into the studio feels like leaving the city noise completely behind.',
      'approved',
      1
    ]);
    await execute(insertTestSql, [
      'Kavita Nair',
      'Expectant Mother',
      'Garbha Sanskar Prenatal Sanctuary',
      'The Garbha Sanskar sessions gave me calmness, trust, and deep bonding with my unborn child. Fatema\'s wisdom and warmth are truly transformative.',
      'approved',
      1
    ]);
  }

  const contentCountRow = await queryGet('SELECT COUNT(*) as count FROM content_entries');
  if (Number(contentCountRow?.count || 0) === 0) {
    const firstUser = await queryGet('SELECT id FROM users ORDER BY id ASC LIMIT 1');
    const authorId = firstUser?.id ?? null;
    const insertContentSql = `
      INSERT INTO content_entries (title, slug, category, excerpt, content, status, tags, author_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await execute(insertContentSql, [
      'The Seven Subtle Energy Centers: An Introduction to Yogic Subtle Anatomy',
      'seven-subtle-energy-centers',
      'chakra',
      'Chakras represent traditional subtle energy vortices along the spinal axis, mapping the dialogue between human consciousness and physical embodiment.',
      'Classical yogic philosophy maps seven primary focal points of prana ascending from the root to the crown...',
      'published',
      'Chakras,Prana,Subtle Energy,Meditation',
      authorId
    ]);
    await execute(insertContentSql, [
      'Understanding Vibration: How Acoustic Frequencies Foster Deep Restoration',
      'understanding-acoustic-frequencies',
      'sound',
      'Sound is not merely perceived through the ears; every cell in the human body vibrates in response to acoustic resonance.',
      'Sound therapy harnesses quartz crystal singing bowls, bronze Tibetan bowls, and gongs to induce parasympathetic calming...',
      'published',
      'Sound Healing,Singing Bowls,432Hz,Vibration',
      authorId
    ]);
    await execute(insertContentSql, [
      'The Breath as Bridge: Calming the Nervous System from Within',
      'breath-as-bridge-to-stillness',
      'yoga',
      'The breath is the only autonomic bodily function that you can also consciously control at will — making it your direct lever for self-regulation.',
      'Through conscious pranayama such as Dirga and 4-7-8 extended exhalations, the vagal nerve signals safety to the cardiac plexus...',
      'published',
      'Breathwork,Pranayama,Vagus Nerve,Stillness',
      authorId
    ]);
  }

  const settingsCountRow = await queryGet('SELECT COUNT(*) as count FROM system_settings');
  if (Number(settingsCountRow?.count || 0) === 0) {
    const insertSettingSql = `
      INSERT INTO system_settings (key, value, category, description)
      VALUES (?, ?, ?, ?)
    `;
    const defaults = [
      ['site_name', 'PAUSE & VIBE | The Healing Studio', 'general', 'Public title of the wellness studio'],
      ['studio_phone', '+91 8306907788', 'contact', 'Primary studio concierge WhatsApp & phone line'],
      ['studio_email', 'pausenvibe@gmail.com', 'contact', 'Primary studio contact email'],
      ['studio_hours', 'Monday – Saturday: 7:00 AM – 7:30 PM IST', 'general', 'Sanctuary operating hours'],
      ['lead_practitioner', 'Fatema Noorani', 'general', 'Lead practitioner and founder'],
      ['announcement_banner_active', 'false', 'announcements', 'Show announcement banner across public header'],
      ['announcement_text', 'Spring 2026 Sound Sanctuary Retreat reservations are now open.', 'announcements', 'Announcement banner content'],
      ['maintenance_mode', 'false', 'system', 'Set website to maintenance mode'],
      ['session_timeout_minutes', '60', 'security', 'Admin session expiration duration in minutes']
    ];
    for (const row of defaults) {
      await execute(insertSettingSql, row);
    }
  }

  const auditCountRow = await queryGet('SELECT COUNT(*) as count FROM audit_logs');
  if (Number(auditCountRow?.count || 0) === 0) {
    await execute(
      `INSERT INTO audit_logs (user_id, username, action, module, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [null, 'system', 'INITIALIZE', 'DATABASE', 'Initialized database schema and verification tables', '127.0.0.1']
    );
  }
}

export async function runSchemaMigrations(options = {}) {
  assertExplicitInitialization(options, 'allowExplicitInit', 'runSchemaMigrations');
  for (const ddl of SCHEMA_STATEMENTS) {
    await execute(ddl);
  }
}

export async function ensureSchemaOnly(options = {}) {
  return runSchemaMigrations(options);
}

export async function ensureDbInitialized(options = {}) {
  assertExplicitInitialization(options, 'allowExplicitInit', 'ensureDbInitialized');
  await runSchemaMigrations({ allowExplicitInit: true });
  if (options?.seed !== false) {
    await seedInitialData({ allowExplicitSeed: true });
  }
}

export async function initDatabase(options = {}) {
  return ensureDbInitialized(options);
}
