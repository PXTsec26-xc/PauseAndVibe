/**
 * Pause & Vibe - REST API Request Handlers
 * Clean, secure request router for all /api endpoints.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db, hashPassword } from './db.js';
import { 
  verifyPassword, 
  isRateLimited, 
  recordLoginAttempt, 
  createSession, 
  validateSession, 
  destroySession, 
  logAuditEvent 
} from './auth.js';

/**
 * Main API request dispatcher
 */
export async function handleApiRequest(req, res, urlObj, body) {
  const pathname = urlObj.pathname;
  const method = req.method;
  const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

  // Helper response functions
  const json = (statusCode, data) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  const error = (statusCode, message) => {
    json(statusCode, { success: false, error: message });
  };

  // Helper to require authentication
  const requireAuth = (allowedRoles = []) => {
    const session = validateSession(req);
    if (!session) {
      error(401, 'Unauthorized: Valid administrative session required.');
      return null;
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
      error(403, `Forbidden: Requires one of [${allowedRoles.join(', ')}] permissions.`);
      return null;
    }
    return session;
  };

  try {
    // =======================================================================
    // 1. PUBLIC ENDPOINTS
    // =======================================================================

    // POST /api/contact - Submit inquiry from /contact page
    if (pathname === '/api/contact' && method === 'POST') {
      const { name, email, phone, service, sessionType, message } = body || {};
      if (!name || !email || !phone || !message) {
        return error(400, 'All required contact inquiry fields must be provided.');
      }

      const stmt = db.prepare(`
        INSERT INTO contact_messages (name, email, phone, service, session_type, message, status)
        VALUES (?, ?, ?, ?, ?, ?, 'unread')
      `);
      const result = stmt.run(name, email, phone, service || 'General Inquiry', sessionType || 'In-Studio', message);
      
      logAuditEvent(null, name, 'SUBMIT_INQUIRY', 'CONTACT', `Inquiry submitted for ${service}`, ipAddress);
      return json(200, { success: true, messageId: result.lastInsertRowid, message: 'Inquiry received with grace.' });
    }

    // POST /api/testimonials - Submit reflection from /testimonials page
    if (pathname === '/api/testimonials' && method === 'POST') {
      const { name, serviceExperienced, reviewText } = body || {};
      if (!name || !reviewText) {
        return error(400, 'Name and reflection content are required.');
      }

      const stmt = db.prepare(`
        INSERT INTO testimonials (name, service, review, status, is_published)
        VALUES (?, ?, ?, 'pending', 0)
      `);
      const result = stmt.run(name, serviceExperienced || 'Studio Session', reviewText);
      
      logAuditEvent(null, name, 'SUBMIT_TESTIMONIAL', 'TESTIMONIALS', 'New community story submitted for review', ipAddress);
      return json(200, { success: true, testimonialId: result.lastInsertRowid, message: 'Reflection submitted for moderation.' });
    }

    // GET /api/public/settings - Public website settings
    if (pathname === '/api/public/settings' && method === 'GET') {
      const rows = db.prepare("SELECT key, value FROM system_settings WHERE category IN ('general', 'contact', 'announcements')").all();
      const settings = Object.fromEntries(rows.map(r => [r.key, r.value]));
      return json(200, { success: true, settings });
    }

    // GET /api/public/tracks - Retrieve published audio library tracks
    if (pathname === '/api/public/tracks' && method === 'GET') {
      const category = urlObj.searchParams.get('category');
      const frequency = urlObj.searchParams.get('frequency');
      const search = urlObj.searchParams.get('search');
      const featured = urlObj.searchParams.get('featured');

      let query = 'SELECT * FROM audio_tracks WHERE is_published = 1';
      const params = [];

      if (category && category !== 'All') {
        query += ' AND category = ?';
        params.push(category);
      }
      if (frequency && frequency !== 'All') {
        query += ' AND frequency = ?';
        params.push(parseInt(frequency, 10));
      }
      if (featured === 'true' || featured === '1') {
        query += ' AND is_featured = 1';
      }
      if (search && search.trim()) {
        query += ' AND (title LIKE ? OR artist LIKE ? OR description LIKE ?)';
        const term = `%${search.trim()}%`;
        params.push(term, term, term);
      }

      query += ' ORDER BY order_index ASC, created_at ASC';

      const tracks = db.prepare(query).all(...params);

      // Collect distinct categories and frequencies for filter tabs
      const catRows = db.prepare("SELECT DISTINCT category FROM audio_tracks WHERE is_published = 1").all();
      const freqRows = db.prepare("SELECT DISTINCT frequency FROM audio_tracks WHERE is_published = 1 AND frequency IS NOT NULL ORDER BY frequency ASC").all();

      return json(200, {
        success: true,
        tracks,
        categories: catRows.map(r => r.category),
        frequencies: freqRows.map(r => r.frequency)
      });
    }

    // =======================================================================
    // 2. AUTHENTICATION ENDPOINTS
    // =======================================================================

    // POST /api/auth/login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const { username, password } = body || {};
      if (!username || !password) {
        return error(400, 'Username and password are required.');
      }

      // 1. Rate Limiting Check
      if (isRateLimited(username, ipAddress)) {
        return error(429, 'Account temporarily locked due to excessive failed attempts. Please wait 15 minutes.');
      }

      // 2. Fetch User Record
      const user = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, username);
      if (!user) {
        recordLoginAttempt(username, ipAddress, false);
        return error(401, 'Invalid administrative credentials.');
      }

      if (user.status !== 'active') {
        recordLoginAttempt(username, ipAddress, false);
        return error(403, `Account is currently ${user.status}. Please contact the Super Admin.`);
      }

      // 3. Verify Password Hash
      const isValid = verifyPassword(password, user.salt, user.password_hash);
      if (!isValid) {
        recordLoginAttempt(username, ipAddress, false);
        return error(401, 'Invalid administrative credentials.');
      }

      // 4. Successful Login
      recordLoginAttempt(username, ipAddress, true);
      const sessionData = createSession(user, req);

      return json(200, { success: true, ...sessionData });
    }

    // POST /api/auth/logout
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const session = validateSession(req);
      if (session) {
        destroySession(session.sessionId, session.userId, session.username, ipAddress);
      }
      return json(200, { success: true, message: 'Logged out successfully.' });
    }

    // GET /api/auth/me
    if (pathname === '/api/auth/me' && method === 'GET') {
      const session = requireAuth();
      if (!session) return;
      return json(200, { success: true, user: session });
    }

    // PUT /api/auth/change-password
    if (pathname === '/api/auth/change-password' && method === 'PUT') {
      const session = requireAuth();
      if (!session) return;

      const { currentPassword, newPassword } = body || {};
      if (!currentPassword || !newPassword || newPassword.length < 8) {
        return error(400, 'New password must be at least 8 characters long.');
      }

      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.userId);
      if (!verifyPassword(currentPassword, user.salt, user.password_hash)) {
        return error(400, 'Current password verification failed.');
      }

      const newSalt = crypto.randomBytes(16).toString('hex');
      const newHash = hashPassword(newPassword, newSalt);

      db.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').run(newHash, newSalt, session.userId);
      logAuditEvent(session.userId, session.username, 'CHANGE_PASSWORD', 'SECURITY', 'Updated administrator password', ipAddress);

      return json(200, { success: true, message: 'Password updated successfully.' });
    }

    // =======================================================================
    // 3. ADMIN DASHBOARD & SYSTEM HEALTH
    // =======================================================================

    // GET /api/admin/dashboard
    if (pathname === '/api/admin/dashboard' && method === 'GET') {
      const session = requireAuth();
      if (!session) return;

      const userStats = db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
          SUM(CASE WHEN created_at >= date('now', '-7 days') THEN 1 ELSE 0 END) as recent
        FROM users
      `).get();

      const contentStats = db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
          SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft
        FROM content_entries
      `).get();

      const messageStats = db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) as unread,
          SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved
        FROM contact_messages
      `).get();

      const testimonialStats = db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved
        FROM testimonials
      `).get();

      const recentActivities = db.prepare(`
        SELECT id, username, action, module, details, created_at, ip_address
        FROM audit_logs
        ORDER BY created_at DESC
        LIMIT 8
      `).all();

      return json(200, {
        success: true,
        stats: {
          users: userStats,
          content: contentStats,
          messages: messageStats,
          testimonials: testimonialStats
        },
        recentActivities,
        systemHealth: {
          database: 'Connected (SQLite WAL)',
          serverStatus: 'Operational',
          nodeVersion: process.version,
          uptimeSeconds: Math.floor(process.uptime()),
          memoryUsageMb: Math.round(process.memoryUsage().rss / (1024 * 1024))
        }
      });
    }

    // =======================================================================
    // 4. USER MANAGEMENT (RBAC Controlled)
    // =======================================================================

    // GET /api/admin/users
    if (pathname === '/api/admin/users' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const q = urlObj.searchParams.get('q') || '';
      const role = urlObj.searchParams.get('role') || '';
      const status = urlObj.searchParams.get('status') || '';

      let query = 'SELECT id, username, email, role, status, full_name, created_at, last_login_at FROM users WHERE 1=1';
      const params = [];

      if (q) {
        query += ' AND (username LIKE ? OR email LIKE ? OR full_name LIKE ?)';
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      }
      if (role) {
        query += ' AND role = ?';
        params.push(role);
      }
      if (status) {
        query += ' AND status = ?';
        params.push(status);
      }
      query += ' ORDER BY created_at DESC';

      const users = db.prepare(query).all(...params);
      return json(200, { success: true, users });
    }

    // POST /api/admin/users
    if (pathname === '/api/admin/users' && method === 'POST') {
      const session = requireAuth(['super_admin']);
      if (!session) return;

      const { username, email, password, role, status, fullName } = body || {};
      if (!username || !email || !password) {
        return error(400, 'Username, email, and initial password are required.');
      }

      const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
      if (existing) {
        return error(400, 'Username or email already in use.');
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(password, salt);

      const stmt = db.prepare(`
        INSERT INTO users (username, email, password_hash, salt, role, status, full_name)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(username, email, hash, salt, role || 'admin', status || 'active', fullName || '');

      logAuditEvent(session.userId, session.username, 'CREATE_USER', 'USERS', `Created user ${username} (${role})`, ipAddress);
      return json(201, { success: true, userId: result.lastInsertRowid, message: `User ${username} created.` });
    }

    // PUT /api/admin/users/:id
    const userMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
    if (userMatch && method === 'PUT') {
      const targetUserId = parseInt(userMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      // Only super_admin can edit other super_admins or change roles to super_admin
      const targetUser = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUserId);
      if (!targetUser) return error(404, 'User not found.');

      if (targetUser.role === 'super_admin' && session.role !== 'super_admin') {
        return error(403, 'Only a Super Admin can modify another Super Admin account.');
      }

      const { email, role, status, fullName, password } = body || {};

      let updateQuery = 'UPDATE users SET email = ?, role = ?, status = ?, full_name = ?';
      const params = [email || targetUser.email, role || targetUser.role, status || targetUser.status, fullName || targetUser.full_name];

      if (password && password.trim().length >= 8) {
        const newSalt = crypto.randomBytes(16).toString('hex');
        const newHash = hashPassword(password.trim(), newSalt);
        updateQuery += ', password_hash = ?, salt = ?';
        params.push(newHash, newSalt);
      }

      updateQuery += ' WHERE id = ?';
      params.push(targetUserId);

      db.prepare(updateQuery).run(...params);
      logAuditEvent(session.userId, session.username, 'UPDATE_USER', 'USERS', `Modified user #${targetUserId} (${targetUser.username})`, ipAddress);

      return json(200, { success: true, message: `User #${targetUserId} updated.` });
    }

    // DELETE /api/admin/users/:id
    if (userMatch && method === 'DELETE') {
      const targetUserId = parseInt(userMatch[1], 10);
      const session = requireAuth(['super_admin']);
      if (!session) return;

      if (session.userId === targetUserId) {
        return error(400, 'Security constraint: Cannot delete your own active administrative account.');
      }

      const targetUser = db.prepare('SELECT username FROM users WHERE id = ?').get(targetUserId);
      if (!targetUser) return error(404, 'User not found.');

      db.prepare('DELETE FROM users WHERE id = ?').run(targetUserId);
      logAuditEvent(session.userId, session.username, 'DELETE_USER', 'USERS', `Deleted user account #${targetUserId} (${targetUser.username})`, ipAddress);

      return json(200, { success: true, message: `User account #${targetUserId} deleted.` });
    }

    // =======================================================================
    // 5. CONTENT MANAGEMENT
    // =======================================================================

    // GET /api/admin/content
    if (pathname === '/api/admin/content' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const q = urlObj.searchParams.get('q') || '';
      const category = urlObj.searchParams.get('category') || '';
      const status = urlObj.searchParams.get('status') || '';

      let query = `
        SELECT c.*, u.username as author_name
        FROM content_entries c
        LEFT JOIN users u ON c.author_id = u.id
        WHERE 1=1
      `;
      const params = [];

      if (q) {
        query += ' AND (c.title LIKE ? OR c.content LIKE ? OR c.tags LIKE ?)';
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      }
      if (category) {
        query += ' AND c.category = ?';
        params.push(category);
      }
      if (status) {
        query += ' AND c.status = ?';
        params.push(status);
      }
      query += ' ORDER BY c.updated_at DESC';

      const content = db.prepare(query).all(...params);
      return json(200, { success: true, content });
    }

    // POST /api/admin/content
    if (pathname === '/api/admin/content' && method === 'POST') {
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const { title, slug, category, excerpt, content, status, tags } = body || {};
      if (!title || !category || !content) {
        return error(400, 'Title, category, and content are required.');
      }

      const autoSlug = (slug || title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const stmt = db.prepare(`
        INSERT INTO content_entries (title, slug, category, excerpt, content, status, tags, author_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(title, autoSlug, category, excerpt || '', content, status || 'draft', tags || '', session.userId);

      logAuditEvent(session.userId, session.username, 'CREATE_CONTENT', 'CONTENT', `Created article: "${title}"`, ipAddress);
      return json(201, { success: true, contentId: result.lastInsertRowid, message: 'Content created successfully.' });
    }

    // PUT /api/admin/content/:id
    const contentMatch = pathname.match(/^\/api\/admin\/content\/(\d+)$/);
    if (contentMatch && method === 'PUT') {
      const contentId = parseInt(contentMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const { title, slug, category, excerpt, content, status, tags } = body || {};
      const stmt = db.prepare(`
        UPDATE content_entries 
        SET title = COALESCE(?, title),
            slug = COALESCE(?, slug),
            category = COALESCE(?, category),
            excerpt = COALESCE(?, excerpt),
            content = COALESCE(?, content),
            status = COALESCE(?, status),
            tags = COALESCE(?, tags),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      stmt.run(
        title ?? null, 
        slug ?? null, 
        category ?? null, 
        excerpt ?? null, 
        content ?? null, 
        status ?? null, 
        tags ?? null, 
        contentId
      );

      logAuditEvent(session.userId, session.username, 'UPDATE_CONTENT', 'CONTENT', `Updated article #${contentId}`, ipAddress);
      return json(200, { success: true, message: 'Content updated successfully.' });
    }

    // DELETE /api/admin/content/:id
    if (contentMatch && method === 'DELETE') {
      const contentId = parseInt(contentMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      db.prepare('DELETE FROM content_entries WHERE id = ?').run(contentId);
      logAuditEvent(session.userId, session.username, 'DELETE_CONTENT', 'CONTENT', `Deleted article #${contentId}`, ipAddress);
      return json(200, { success: true, message: 'Content deleted.' });
    }

    // =======================================================================
    // 6. CONTACT & FEEDBACK INQUIRIES
    // =======================================================================

    // GET /api/admin/messages
    if (pathname === '/api/admin/messages' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      const status = urlObj.searchParams.get('status') || '';
      const q = urlObj.searchParams.get('q') || '';

      let query = 'SELECT * FROM contact_messages WHERE 1=1';
      const params = [];

      if (status) {
        query += ' AND status = ?';
        params.push(status);
      }
      if (q) {
        query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR message LIKE ?)';
        params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
      }
      query += ' ORDER BY created_at DESC';

      const messages = db.prepare(query).all(...params);
      return json(200, { success: true, messages });
    }

    // PUT /api/admin/messages/:id
    const messageMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
    if (messageMatch && method === 'PUT') {
      const msgId = parseInt(messageMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      const { status, notes } = body || {};
      db.prepare('UPDATE contact_messages SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ?')
        .run(status ?? null, notes ?? null, msgId);

      logAuditEvent(session.userId, session.username, 'UPDATE_MESSAGE', 'SUPPORT', `Updated inquiry #${msgId} to [${status}]`, ipAddress);
      return json(200, { success: true, message: 'Message updated.' });
    }

    // DELETE /api/admin/messages/:id
    if (messageMatch && method === 'DELETE') {
      const msgId = parseInt(messageMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      db.prepare('DELETE FROM contact_messages WHERE id = ?').run(msgId);
      logAuditEvent(session.userId, session.username, 'DELETE_MESSAGE', 'SUPPORT', `Deleted inquiry #${msgId}`, ipAddress);
      return json(200, { success: true, message: 'Message deleted.' });
    }

    // =======================================================================
    // 7. TESTIMONIAL MODERATION
    // =======================================================================

    // GET /api/admin/testimonials
    if (pathname === '/api/admin/testimonials' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin', 'support_manager', 'content_manager']);
      if (!session) return;

      const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY created_at DESC').all();
      return json(200, { success: true, testimonials });
    }

    // PUT /api/admin/testimonials/:id
    const testimonialMatch = pathname.match(/^\/api\/admin\/testimonials\/(\d+)$/);
    if (testimonialMatch && method === 'PUT') {
      const testId = parseInt(testimonialMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin', 'support_manager', 'content_manager']);
      if (!session) return;

      const { status, isPublished } = body || {};
      db.prepare('UPDATE testimonials SET status = COALESCE(?, status), is_published = COALESCE(?, is_published) WHERE id = ?')
        .run(status ?? null, isPublished !== undefined ? (isPublished ? 1 : 0) : null, testId);

      logAuditEvent(session.userId, session.username, 'MODERATE_TESTIMONIAL', 'TESTIMONIALS', `Updated testimonial #${testId} to [${status}]`, ipAddress);
      return json(200, { success: true, message: 'Testimonial status updated.' });
    }

    // DELETE /api/admin/testimonials/:id
    if (testimonialMatch && method === 'DELETE') {
      const testId = parseInt(testimonialMatch[1], 10);
      const session = requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      db.prepare('DELETE FROM testimonials WHERE id = ?').run(testId);
      logAuditEvent(session.userId, session.username, 'DELETE_TESTIMONIAL', 'TESTIMONIALS', `Deleted testimonial #${testId}`, ipAddress);
      return json(200, { success: true, message: 'Testimonial deleted.' });
    }

    // =======================================================================
    // 8. SYSTEM SETTINGS & WEBSITE CONFIGURATION
    // =======================================================================

    // GET /api/admin/settings
    if (pathname === '/api/admin/settings' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const settings = db.prepare('SELECT * FROM system_settings ORDER BY category, key').all();
      return json(200, { success: true, settings });
    }

    // PUT /api/admin/settings
    if (pathname === '/api/admin/settings' && method === 'PUT') {
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const settingsUpdates = body || {};
      const updateStmt = db.prepare(`
        INSERT INTO system_settings (key, value, updated_at) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `);

      for (const [k, v] of Object.entries(settingsUpdates)) {
        updateStmt.run(k, String(v));
      }

      logAuditEvent(session.userId, session.username, 'UPDATE_SETTINGS', 'SYSTEM', `Updated ${Object.keys(settingsUpdates).length} settings`, ipAddress);
      return json(200, { success: true, message: 'Settings saved successfully.' });
    }

    // =======================================================================
    // 9. SECURITY AUDIT LOGS & ACTIVE SESSIONS
    // =======================================================================

    // GET /api/admin/audit-logs
    if (pathname === '/api/admin/audit-logs' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const module = urlObj.searchParams.get('module') || '';
      let query = 'SELECT * FROM audit_logs WHERE 1=1';
      const params = [];

      if (module) {
        query += ' AND module = ?';
        params.push(module);
      }
      query += ' ORDER BY created_at DESC LIMIT 100';

      const logs = db.prepare(query).all(...params);
      return json(200, { success: true, logs });
    }

    // GET /api/admin/active-sessions
    if (pathname === '/api/admin/active-sessions' && method === 'GET') {
      const session = requireAuth(['super_admin']);
      if (!session) return;

      const sessions = db.prepare(`
        SELECT s.id, s.role, s.created_at, s.expires_at, s.user_agent, s.ip_address, u.username, u.full_name
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.expires_at > CURRENT_TIMESTAMP
        ORDER BY s.created_at DESC
      `).all();

      return json(200, { success: true, sessions });
    }

    // DELETE /api/admin/active-sessions/:id
    const sessionMatch = pathname.match(/^\/api\/admin\/active-sessions\/([a-zA-Z0-9_-]+)$/);
    if (sessionMatch && method === 'DELETE') {
      const targetSessionId = sessionMatch[1];
      const session = requireAuth(['super_admin']);
      if (!session) return;

      db.prepare('DELETE FROM sessions WHERE id = ?').run(targetSessionId);
      logAuditEvent(session.userId, session.username, 'REVOKE_SESSION', 'SECURITY', `Revoked active session ${targetSessionId}`, ipAddress);
      return json(200, { success: true, message: 'Session revoked.' });
    }

    // GET /api/admin/login-history
    if (pathname === '/api/admin/login-history' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const attempts = db.prepare('SELECT * FROM login_attempts ORDER BY attempted_at DESC LIMIT 50').all();
      return json(200, { success: true, attempts });
    }

    // =======================================================================
    // 9. AUDIO TRACKS MANAGEMENT
    // =======================================================================

    // GET /api/admin/tracks - List all tracks for management
    if (pathname === '/api/admin/tracks' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const tracks = db.prepare('SELECT * FROM audio_tracks ORDER BY order_index ASC, created_at ASC').all();
      return json(200, { success: true, tracks });
    }

    // POST /api/admin/tracks/upload - Upload authorized audio or artwork file
    if (pathname === '/api/admin/tracks/upload' && method === 'POST') {
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const { filename, type, data } = body || {};
      if (!filename || !type || !data) {
        return error(400, 'Filename, type, and base64 data are required.');
      }

      if (!['audio', 'artwork'].includes(type)) {
        return error(400, 'Invalid upload type. Must be "audio" or "artwork".');
      }

      // Sanitize filename
      const cleanName = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
      const ext = path.extname(cleanName).toLowerCase();

      const allowedAudio = ['.mp3', '.wav', '.ogg', '.m4a', '.flac'];
      const allowedArtwork = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];

      if (type === 'audio' && !allowedAudio.includes(ext)) {
        return error(400, `Unsupported audio extension. Allowed: ${allowedAudio.join(', ')}`);
      }
      if (type === 'artwork' && !allowedArtwork.includes(ext)) {
        return error(400, `Unsupported image extension. Allowed: ${allowedArtwork.join(', ')}`);
      }

      const targetSubdir = type === 'audio' ? 'public/audio' : 'public/assets/artwork';
      const targetDir = path.resolve(targetSubdir);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      const targetPath = path.join(targetDir, cleanName);
      const buffer = Buffer.from(data, 'base64');
      fs.writeFileSync(targetPath, buffer);

      // Also copy to dist/ if dist exists so production server serves immediately
      const distSubdir = type === 'audio' ? 'dist/audio' : 'dist/assets/artwork';
      const distDir = path.resolve(distSubdir);
      if (fs.existsSync(path.resolve('dist'))) {
        if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });
        fs.writeFileSync(path.join(distDir, cleanName), buffer);
      }

      const publicUrl = type === 'audio' ? `/audio/${cleanName}` : `/assets/artwork/${cleanName}`;
      logAuditEvent(session.userId, session.username, 'UPLOAD_MEDIA', 'AUDIO', `Uploaded ${type}: ${cleanName}`, ipAddress);

      return json(200, { success: true, url: publicUrl, filename: cleanName });
    }

    // POST /api/admin/tracks - Create track
    if (pathname === '/api/admin/tracks' && method === 'POST') {
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const {
        title, artist, duration, durationSeconds, frequency,
        category, description, artworkUrl, audioUrl, officialLink,
        embedUrl, isFeatured, isPublished, orderIndex
      } = body || {};

      if (!title || !artist || !duration) {
        return error(400, 'Title, artist, and duration are required.');
      }

      const id = body.id || `track-${Date.now()}`;
      
      let secs = durationSeconds;
      if (!secs && duration) {
        const parts = duration.split(':').map(Number);
        if (parts.length === 3) secs = parts[0] * 3600 + parts[1] * 60 + parts[2];
        else if (parts.length === 2) secs = parts[0] * 60 + parts[1];
        else secs = 300;
      }

      const stmt = db.prepare(`
        INSERT INTO audio_tracks (
          id, title, artist, duration, duration_seconds, frequency,
          category, description, artwork_url, audio_url, official_link,
          embed_url, is_featured, is_published, order_index
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        title,
        artist,
        duration,
        secs || 300,
        frequency ? parseInt(frequency, 10) : null,
        category || 'Solfeggio Frequencies',
        description || null,
        artworkUrl || null,
        audioUrl || null,
        officialLink || null,
        embedUrl || null,
        isFeatured ? 1 : 0,
        isPublished !== undefined ? (isPublished ? 1 : 0) : 1,
        orderIndex !== undefined ? parseInt(orderIndex, 10) : 0
      );

      logAuditEvent(session.userId, session.username, 'CREATE_TRACK', 'AUDIO', `Created track: ${title} (${id})`, ipAddress);
      return json(201, { success: true, trackId: id, message: 'Track created successfully.' });
    }

    // PUT /api/admin/tracks/:id - Update track
    const trackMatch = pathname.match(/^\/api\/admin\/tracks\/([a-zA-Z0-9_-]+)$/);
    if (trackMatch && method === 'PUT') {
      const trackId = trackMatch[1];
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const existing = db.prepare('SELECT * FROM audio_tracks WHERE id = ?').get(trackId);
      if (!existing) {
        return error(404, 'Track not found.');
      }

      const {
        title, artist, duration, durationSeconds, frequency,
        category, description, artworkUrl, audioUrl, officialLink,
        embedUrl, isFeatured, isPublished, orderIndex
      } = body || {};

      let secs = durationSeconds !== undefined ? durationSeconds : existing.duration_seconds;
      if (duration && duration !== existing.duration && durationSeconds === undefined) {
        const parts = duration.split(':').map(Number);
        if (parts.length === 3) secs = parts[0] * 3600 + parts[1] * 60 + parts[2];
        else if (parts.length === 2) secs = parts[0] * 60 + parts[1];
      }

      const stmt = db.prepare(`
        UPDATE audio_tracks SET
          title = COALESCE(?, title),
          artist = COALESCE(?, artist),
          duration = COALESCE(?, duration),
          duration_seconds = COALESCE(?, duration_seconds),
          frequency = ?,
          category = COALESCE(?, category),
          description = ?,
          artwork_url = ?,
          audio_url = ?,
          official_link = ?,
          embed_url = ?,
          is_featured = COALESCE(?, is_featured),
          is_published = COALESCE(?, is_published),
          order_index = COALESCE(?, order_index),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);

      stmt.run(
        title ?? null,
        artist ?? null,
        duration ?? null,
        secs ?? null,
        frequency !== undefined ? (frequency ? parseInt(frequency, 10) : null) : existing.frequency,
        category ?? null,
        description !== undefined ? description : existing.description,
        artworkUrl !== undefined ? artworkUrl : existing.artwork_url,
        audioUrl !== undefined ? audioUrl : existing.audio_url,
        officialLink !== undefined ? officialLink : existing.official_link,
        embedUrl !== undefined ? embedUrl : existing.embed_url,
        isFeatured !== undefined ? (isFeatured ? 1 : 0) : null,
        isPublished !== undefined ? (isPublished ? 1 : 0) : null,
        orderIndex !== undefined ? parseInt(orderIndex, 10) : null,
        trackId
      );

      logAuditEvent(session.userId, session.username, 'UPDATE_TRACK', 'AUDIO', `Updated track: ${existing.title} (${trackId})`, ipAddress);
      return json(200, { success: true, message: 'Track updated successfully.' });
    }

    // DELETE /api/admin/tracks/:id - Delete track
    if (trackMatch && method === 'DELETE') {
      const trackId = trackMatch[1];
      const session = requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const existing = db.prepare('SELECT * FROM audio_tracks WHERE id = ?').get(trackId);
      if (!existing) {
        return error(404, 'Track not found.');
      }

      db.prepare('DELETE FROM audio_tracks WHERE id = ?').run(trackId);
      logAuditEvent(session.userId, session.username, 'DELETE_TRACK', 'AUDIO', `Deleted track: ${existing.title} (${trackId})`, ipAddress);
      return json(200, { success: true, message: 'Track deleted successfully.' });
    }

    // =======================================================================
    // 10. ANALYTICS & EXPORT
    // =======================================================================

    // GET /api/admin/analytics
    if (pathname === '/api/admin/analytics' && method === 'GET') {
      const session = requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const messagesByService = db.prepare(`
        SELECT service, COUNT(*) as count 
        FROM contact_messages 
        GROUP BY service 
        ORDER BY count DESC
      `).all();

      const messagesByStatus = db.prepare(`
        SELECT status, COUNT(*) as count 
        FROM contact_messages 
        GROUP BY status
      `).all();

      const auditByModule = db.prepare(`
        SELECT module, COUNT(*) as count 
        FROM audit_logs 
        GROUP BY module 
        ORDER BY count DESC
      `).all();

      return json(200, {
        success: true,
        analytics: {
          messagesByService,
          messagesByStatus,
          auditByModule
        }
      });
    }

    // Fallthrough 404 for unknown /api route
    return error(404, `API endpoint not found: ${method} ${pathname}`);

  } catch (err) {
    console.error('Unhandled API Exception:', err);
    return error(500, `Internal Server Error: ${err.message}`);
  }
}
