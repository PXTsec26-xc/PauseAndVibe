/**
 * Pause & Vibe - Persistent Database Layer
 * Powered natively by Node.js 24 node:sqlite DatabaseSync
 * Database location: data/pause_and_vibe.db
 */

import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.resolve(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'pause_and_vibe.db');
export const db = new DatabaseSync(dbPath);

// Enable WAL mode for high performance and integrity
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

/**
 * Initialize Schema Tables
 */
export function initDatabase() {
  // 1. Users Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin', -- 'super_admin', 'admin', 'content_manager', 'support_manager'
      status TEXT NOT NULL DEFAULT 'active', -- 'active', 'inactive', 'suspended'
      full_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login_at DATETIME
    );
  `);

  // 2. Sessions Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      user_agent TEXT,
      ip_address TEXT
    );
  `);

  // 3. Contact Inquiries Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      service TEXT NOT NULL,
      session_type TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread', -- 'unread', 'read', 'in_progress', 'resolved'
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Testimonials Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'Studio Community Seeker',
      service TEXT NOT NULL,
      review TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'approved', -- 'pending', 'approved', 'rejected'
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Content Entries Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS content_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL, -- 'yoga', 'chakra', 'sound', 'meditation', 'nutrition', 'lifestyle'
      excerpt TEXT,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published', -- 'draft', 'published', 'archived'
      tags TEXT,
      author_id INTEGER REFERENCES users(id),
      published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 6. System Settings Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      description TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 7. Audit Logs Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      username TEXT,
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 8. Login Attempts Table (Rate limiting & brute-force defense)
  db.exec(`
    CREATE TABLE IF NOT EXISTS login_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT,
      ip_address TEXT,
      success INTEGER NOT NULL,
      attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 9. Audio Tracks Table (Sound Healing Library Catalogue)
  db.exec(`
    CREATE TABLE IF NOT EXISTS audio_tracks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      duration TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL,
      frequency INTEGER,
      category TEXT NOT NULL,
      description TEXT,
      artwork_url TEXT,
      audio_url TEXT,
      official_link TEXT,
      embed_url TEXT,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default Super Admin if no users exist
  seedInitialData();
}

/**
 * Hash password with scrypt
 */
export function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

/**
 * Seed initial administrative data and default settings
 */
function seedInitialData() {
  const countStmt = db.prepare('SELECT COUNT(*) as count FROM users');
  const userCount = countStmt.get().count;

  if (userCount === 0) {
    const salt = crypto.randomBytes(16).toString('hex');
    // Default initial administrator credentials
    const defaultPassword = 'PauseVibe@Admin2026!';
    const hash = hashPassword(defaultPassword, salt);

    const insertAdmin = db.prepare(`
      INSERT INTO users (username, email, password_hash, salt, role, status, full_name)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertAdmin.run(
      'admin',
      'admin@pauseandvibe.com',
      hash,
      salt,
      'super_admin',
      'active',
      'Fatema Noorani (Studio Director)'
    );

    // Also seed a Content Manager and Support Manager for RBAC demonstrations
    const saltContent = crypto.randomBytes(16).toString('hex');
    insertAdmin.run(
      'content_editor',
      'content@pauseandvibe.com',
      hashPassword('Content@Vibe2026!', saltContent),
      saltContent,
      'content_manager',
      'active',
      'Siddharth Mehta (Editorial Lead)'
    );

    const saltSupport = crypto.randomBytes(16).toString('hex');
    insertAdmin.run(
      'concierge_support',
      'support@pauseandvibe.com',
      hashPassword('Support@Vibe2026!', saltSupport),
      saltSupport,
      'support_manager',
      'active',
      'Aarti Varma (Sanctuary Concierge)'
    );

    console.log('[Database] Seeded 3 administrative accounts with RBAC roles.');
  }

  // Seed Initial Contact Inquiries if empty
  const msgCount = db.prepare('SELECT COUNT(*) as count FROM contact_messages').get().count;
  if (msgCount === 0) {
    const insertMsg = db.prepare(`
      INSERT INTO contact_messages (name, email, phone, service, session_type, message, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertMsg.run(
      'Priya Sharma',
      'priya.sharma@example.com',
      '+91 98201 44552',
      'Sound Healing & Acoustic Therapy',
      'In-Studio Private Sanctuary Session',
      'Looking for a private 1-on-1 sound bath session to relieve chronic tension from high-stress corporate work. Interested in Saturday morning slots.',
      'unread',
      'Preferred slot: 10:00 AM'
    );

    insertMsg.run(
      'Rohan Kapoor',
      'rohan.k@example.com',
      '+91 98450 12345',
      'Chakra Alignment & Subtle Energy',
      'In-Studio Private Sanctuary Session',
      'Inquiring about chakra balancing combined with gentle breathwork. Have practiced Hatha yoga for two years.',
      'read',
      'Follow-up scheduled'
    );

    insertMsg.run(
      'Meera Sen',
      'meera.sen@example.com',
      '+91 97110 99887',
      'Pregnancy Yoga / Garbha Sanskar',
      'In-Studio Private Sanctuary Session',
      'Currently in my second trimester (22 weeks). Doctor approved gentle prenatal movement. Warmly seeking Garbha Sanskar guidance with Fatema.',
      'in_progress',
      'Medical clearance confirmed'
    );
  }

  // Seed Initial Testimonials if empty
  const testCount = db.prepare('SELECT COUNT(*) as count FROM testimonials').get().count;
  if (testCount === 0) {
    const insertTest = db.prepare(`
      INSERT INTO testimonials (name, role, service, review, status, is_published)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertTest.run(
      'Elena Vance',
      'Wellness Seeker & Student',
      'Sound Healing & Chakra Alignment',
      'Pause & Vibe completely changed my relationship with stillness. The sound healing and chakra sessions brought me a clarity I hadn\'t felt in years. Fatema\'s guidance creates an environment where you feel deeply held and genuinely heard.',
      'approved',
      1
    );

    insertTest.run(
      'Aditya Desai',
      'Architect & Mindfulness Practitioner',
      'Tibetan Bowl Sound Therapy',
      'The acoustic overtone immersion helped dissolve acute sleep disruption. Stepping into the studio feels like leaving the city noise completely behind.',
      'approved',
      1
    );

    insertTest.run(
      'Kavita Nair',
      'Expectant Mother',
      'Garbha Sanskar Prenatal Sanctuary',
      'The Garbha Sanskar sessions gave me calmness, trust, and deep bonding with my unborn child. Fatema\'s wisdom and warmth are truly transformative.',
      'approved',
      1
    );
  }

  // Seed Initial Content Entries if empty
  const contentCount = db.prepare('SELECT COUNT(*) as count FROM content_entries').get().count;
  if (contentCount === 0) {
    const insertContent = db.prepare(`
      INSERT INTO content_entries (title, slug, category, excerpt, content, status, tags, author_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertContent.run(
      'The Seven Subtle Energy Centers: An Introduction to Yogic Subtle Anatomy',
      'seven-subtle-energy-centers',
      'chakra',
      'Chakras represent traditional subtle energy vortices along the spinal axis, mapping the dialogue between human consciousness and physical embodiment.',
      'Classical yogic philosophy maps seven primary focal points of prana ascending from the root to the crown...',
      'published',
      'Chakras,Prana,Subtle Energy,Meditation'
    );

    insertContent.run(
      'Understanding Vibration: How Acoustic Frequencies Foster Deep Restoration',
      'understanding-acoustic-frequencies',
      'sound',
      'Sound is not merely perceived through the ears; every cell in the human body vibrates in response to acoustic resonance.',
      'Sound therapy harnesses quartz crystal singing bowls, bronze Tibetan bowls, and gongs to induce parasympathetic calming...',
      'published',
      'Sound Healing,Singing Bowls,432Hz,Vibration'
    );

    insertContent.run(
      'The Breath as Bridge: Calming the Nervous System from Within',
      'breath-as-bridge-to-stillness',
      'yoga',
      'The breath is the only autonomic bodily function that you can also consciously control at will — making it your direct lever for self-regulation.',
      'Through conscious pranayama such as Dirga and 4-7-8 extended exhalations, the vagal nerve signals safety to the cardiac plexus...',
      'published',
      'Breathwork,Pranayama,Vagus Nerve,Stillness'
    );
  }

  // Seed Initial System Settings
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM system_settings').get().count;
  if (settingsCount === 0) {
    const insertSetting = db.prepare(`
      INSERT INTO system_settings (key, value, category, description)
      VALUES (?, ?, ?, ?)
    `);

    insertSetting.run('site_name', 'PAUSE & VIBE | The Healing Studio', 'general', 'Public title of the wellness studio');
    insertSetting.run('studio_phone', '+91 8306907788', 'contact', 'Primary studio concierge WhatsApp & phone line');
    insertSetting.run('studio_email', 'pausenvibe@gmail.com', 'contact', 'Primary studio contact email');
    insertSetting.run('studio_hours', 'Monday – Saturday: 7:00 AM – 7:30 PM IST', 'general', 'Sanctuary operating hours');
    insertSetting.run('lead_practitioner', 'Fatema Noorani', 'general', 'Lead practitioner and founder');
    insertSetting.run('announcement_banner_active', 'false', 'announcements', 'Show announcement banner across public header');
    insertSetting.run('announcement_text', 'Spring 2026 Sound Sanctuary Retreat reservations are now open.', 'announcements', 'Announcement banner content');
    insertSetting.run('maintenance_mode', 'false', 'system', 'Set website to maintenance mode');
    insertSetting.run('session_timeout_minutes', '60', 'security', 'Admin session expiration duration in minutes');
  }

  // Seed initial audit log
  const auditCount = db.prepare('SELECT COUNT(*) as count FROM audit_logs').get().count;
  if (auditCount === 0) {
    const insertAudit = db.prepare(`
      INSERT INTO audit_logs (user_id, username, action, module, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertAudit.run(1, 'system', 'INITIALIZE', 'DATABASE', 'Initialized SQLite database tables and security schema', '127.0.0.1');
  }

  // Seed Initial Audio Tracks (Sound Healing Library Catalogue)
  const trackCount = db.prepare('SELECT COUNT(*) as count FROM audio_tracks').get().count;
  if (trackCount === 0) {
    const insertTrack = db.prepare(`
      INSERT INTO audio_tracks (
        id, title, artist, duration, duration_seconds, frequency,
        category, description, artwork_url, audio_url, official_link,
        embed_url, is_featured, is_published, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // 1. 396 Hz Liberation from Fear - Source Vibrations (4:45)
    insertTrack.run(
      'track-396-liberation',
      '396 Hz Liberation from Fear',
      'Source Vibrations',
      '4:45',
      285,
      396,
      'Solfeggio Frequencies',
      'Resonant 396 Hz grounding soundscape by Jason Eric Welch from Solfeggio Harmonics Vol. 1. Traditionally associated with releasing subconscious fear, guilt, and emotional blockage.',
      '/assets/artwork/track-396-liberation.svg',
      null,
      'https://www.youtube.com/watch?v=AUZIYQHKOftLiqXDAmuhzjOEabOud7F7hmmBdffNxgiwNdLQv4QieS_JrBgQpTf2looGtjScUOyxUVyr4qLtII9XFYZBydj3akJ9K3XgyCfObexfBX1J-LDTN5UzToNPhLrIW30D',
      'https://www.youtube-nocookie.com/embed/AUZIYQHKOftLiqXDAmuhzjOEabOud7F7hmmBdffNxgiwNdLQv4QieS_JrBgQpTf2looGtjScUOyxUVyr4qLtII9XFYZBydj3akJ9K3XgyCfObexfBX1J-LDTN5UzToNPhLrIW30D',
      1,
      1,
      1
    );

    // 2. Dhyāna - Elof Sunflower (4:22)
    insertTrack.run(
      'track-dhyana',
      'Dhyāna',
      'Elof Sunflower',
      '4:22',
      262,
      432,
      'Meditation',
      'Contemplative acoustic and atmospheric soundscape for quiet stillness, mindful breath, and internal focus from the album Mindful Meditation.',
      '/assets/artwork/track-dhyana.svg',
      null,
      'https://music.youtube.com/search?q=Elof+Sunflower+Dhyana',
      null,
      1,
      1,
      2
    );

    // 3. Deep Theta 7 Hz, Pt. 10 (Revised) - Steven Halpern (5:18)
    insertTrack.run(
      'track-deep-theta',
      'Deep Theta 7 Hz, Pt. 10 (Revised)',
      'Steven Halpern',
      '5:18',
      318,
      7,
      'Theta Waves',
      'Pioneering brainwave entrainment by Steven Halpern from Deep Theta. Utilizes Rhodes electric piano and 7 Hz theta pulses for deep restorative states.',
      '/assets/artwork/track-deep-theta.svg',
      null,
      'https://www.youtube.com/watch?v=AUZIYQG-6xQC0TugwLzYF23exaexG6ewXKFfb4SPzyJxhTLZg7edqOduC_9xLPak1wtGW8THPF8GZHHt25-hQIziUti1jjee8FTnyFz9S4ljJyrS4YC8GArAkR16B9OKNiSRQ_GM',
      'https://www.youtube-nocookie.com/embed/AUZIYQG-6xQC0TugwLzYF23exaexG6ewXKFfb4SPzyJxhTLZg7edqOduC_9xLPak1wtGW8THPF8GZHHt25-hQIziUti1jjee8FTnyFz9S4ljJyrS4YC8GArAkR16B9OKNiSRQ_GM',
      1,
      1,
      3
    );

    // 4. 528 Hz DNA Repair Frequency - Yevhenii Khonin (1:12:03)
    insertTrack.run(
      'track-528-dna',
      '528 Hz DNA Repair Frequency',
      'Yevhenii Khonin',
      '1:12:03',
      4323,
      528,
      'Solfeggio Frequencies',
      'Extended harmonic composition centered around 528 Hz from Space Music Meditation Interstellar Deep Space Journey. Popularly embraced for heart expansion and peaceful renewal.',
      '/assets/artwork/track-528-dna.svg',
      null,
      'https://www.youtube.com/watch?v=AUZIYQH1DIRwMCYSlrOghSdwECMNxclDSK07za2HnwN7mUFLORTaX6V7RebZ9t-kbgQSbwRiLnipvcgjQt_MKtDnXlWVUu6ifmeIkvYmRT5gX0uuG4nK6NdvbPu3jiBsiPY17mxa',
      'https://www.youtube-nocookie.com/embed/AUZIYQH1DIRwMCYSlrOghSdwECMNxclDSK07za2HnwN7mUFLORTaX6V7RebZ9t-kbgQSbwRiLnipvcgjQt_MKtDnXlWVUu6ifmeIkvYmRT5gX0uuG4nK6NdvbPu3jiBsiPY17mxa',
      1,
      1,
      4
    );

    // 5. 417 Hz Solfeggio Frequency - Sound Healing Vibes (1:00:00)
    insertTrack.run(
      'track-417-solfeggio',
      '417 Hz Solfeggio Frequency',
      'Sound Healing Vibes',
      '1:00:00',
      3600,
      417,
      'Solfeggio Frequencies',
      'Pure 417 Hz tuning fork and acoustic crystal sound bath designed to facilitate deep energy cleansing and gentle emotional transformation.',
      '/assets/artwork/track-417-solfeggio.svg',
      null,
      'https://www.youtube.com/watch?v=AUZIYQGV8Ri9SGa70vGctgGHon2Q0CWywOfYTgGKY7YR8scQWvHKej8J2xrrZ5eCn0kCLtB0m4GJRCZ_snqYrys-XNAwfWq7bWhWReSCUyvotXuTyDmE88WU0ddL6JminhaDZ9l_zer2',
      'https://www.youtube-nocookie.com/embed/AUZIYQGV8Ri9SGa70vGctgGHon2Q0CWywOfYTgGKY7YR8scQWvHKej8J2xrrZ5eCn0kCLtB0m4GJRCZ_snqYrys-XNAwfWq7bWhWReSCUyvotXuTyDmE88WU0ddL6JminhaDZ9l_zer2',
      0,
      1,
      5
    );

    // 6. 396 Hz Destroy Unconscious Blockages and Negativity - Music Body and Spirit (41:59)
    insertTrack.run(
      'track-396-unconscious',
      '396 Hz Destroy Unconscious Blockages and Negativity',
      'Music Body and Spirit',
      '41:59',
      2519,
      396,
      'Solfeggio Frequencies',
      'Deep resonance meditation combining 396 Hz solfeggio tones with ambient harmonics for releasing subconscious emotional barriers and grounding the nervous system.',
      '/assets/artwork/track-396-unconscious.svg',
      null,
      'https://www.youtube.com/watch?v=AUZIYQEGRW_0dyBKsPbhFeOfpwblYEVRDRb2Iltctnhu6zlmXZhhzydnfUfBPHpnEDbIuTzTZk2nby1DsdorpxF90YmcSEWmOKhA4DA4u8RhwklnZMF1PdSyoOJGXdHEhGoyw6Q',
      'https://www.youtube-nocookie.com/embed/AUZIYQEGRW_0dyBKsPbhFeOfpwblYEVRDRb2Iltctnhu6zlmXZhhzydnfUfBPHpnEDbIuTzTZk2nby1DsdorpxF90YmcSEWmOKhA4DA4u8RhwklnZMF1PdSyoOJGXdHEhGoyw6Q',
      0,
      1,
      6
    );

    // 7. OM Chanting at 432Hz - Meditative Mind (29:49)
    insertTrack.run(
      'track-432-om',
      'OM Chanting at 432Hz',
      'Meditative Mind',
      '29:49',
      1789,
      432,
      'OM Chanting',
      'Sacred primordial OM (AUM) mantra chanted in harmonic 432 Hz alignment by Dilpreet Bhatia. Anchors breathwork, yoga, and contemplative meditation in deep calm.',
      '/assets/artwork/track-432-om.svg',
      null,
      'https://www.youtube.com/watch?v=AUZIYQGa1QgkkXVmjkOHWUvml-N91BTNWd6uXVNsAi50d6TL_UXQLpPpxyJ4pj_RmznikcfAmfHC05YzJkMrzvlNxoGgPCnEAGzuSdu9EQDn1pY7pCWo_BAPUOwuDLVYpMAKTTf_',
      'https://www.youtube-nocookie.com/embed/AUZIYQGa1QgkkXVmjkOHWUvml-N91BTNWd6uXVNsAi50d6TL_UXQLpPpxyJ4pj_RmznikcfAmfHC05YzJkMrzvlNxoGgPCnEAGzuSdu9EQDn1pY7pCWo_BAPUOwuDLVYpMAKTTf_',
      1,
      1,
      7
    );

    console.log('[Database] Seeded 7 authentic Sound Healing Library tracks.');
  }
}

// Auto-initialize schema on import
initDatabase();
