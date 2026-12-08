/**
 * Pause & Vibe - REST API Request Handlers (Async Turso + Local SQLite Adapter)
 * Clean, secure request router for all /api endpoints.
 */

import {
  getDatabaseMode,
  isSchemaMissingError,
  verifyDatabaseConnectivity,
  queryAll,
  queryGet,
  execute,
  hashPasswordBcrypt
} from './db.js';
import {
  getClientIp,
  verifyPassword,
  isRateLimited,
  recordLoginAttempt,
  createSession,
  validateSession,
  destroySession,
  logAuditEvent
} from './auth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_USER_ROLES = new Set(['super_admin', 'admin', 'content_manager', 'support_manager']);
const VALID_USER_STATUSES = new Set(['active', 'inactive', 'suspended']);
const VALID_CONTENT_STATUSES = new Set(['draft', 'published']);
const VALID_MESSAGE_STATUSES = new Set(['unread', 'in_progress', 'resolved']);
const VALID_TESTIMONIAL_STATUSES = new Set(['pending', 'approved', 'rejected']);

function readTrimmedString(value, maxLength) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

function readOptionalString(value, maxLength) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLength) return null;
  return trimmed;
}

function setSecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Origin');

  const requestOrigin = req?.headers?.origin;
  const allowedOrigin = process.env.ALLOWED_ORIGIN && process.env.ALLOWED_ORIGIN.trim();
  if (requestOrigin && allowedOrigin && requestOrigin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
}

/**
 * Main API request dispatcher
 */
export async function handleApiRequest(req, res, urlObj, body) {
  const pathname = urlObj.pathname;
  const method = req.method;
  const ipAddress = getClientIp(req);

  setSecurityHeaders(req, res);

  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  // Helper response functions
  const json = (statusCode, data) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };

  const error = (statusCode, message, extra = {}) => {
    json(statusCode, { success: false, error: message, ...extra });
  };

  // Helper to require authentication (async session check)
  const requireAuth = async (allowedRoles = []) => {
    const session = await validateSession(req);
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
    // 0. READ-ONLY HEALTH & CONNECTIVITY CHECK
    // =======================================================================

    // GET /api/health - Minimal read-only DB connectivity & schema readiness check
    if (pathname === '/api/health' && method === 'GET') {
      const health = await verifyDatabaseConnectivity();
      if (!health.schemaReady) {
        return json(503, {
          success: false,
          status: 'degraded',
          code: 'DB_NOT_INITIALIZED',
          database: health.mode,
          schemaReady: false,
          missingTablesCount: health.missingTables.length,
          error: 'Database schema is not initialized.'
        });
      }
      return json(200, {
        success: true,
        status: 'operational',
        database: health.mode,
        schemaReady: true
      });
    }

    // =======================================================================
    // 1. PUBLIC ENDPOINTS
    // =======================================================================

    // POST /api/contact - Submit inquiry from /contact page
    if (pathname === '/api/contact' && method === 'POST') {
      const raw = body || {};
      const name = readTrimmedString(raw.name, 120);
      const email = readTrimmedString(raw.email, 180);
      const phone = readTrimmedString(raw.phone, 40);
      const message = readTrimmedString(raw.message, 5000);
      const service = readOptionalString(raw.service, 120) || 'General Inquiry';
      const sessionType = readOptionalString(raw.sessionType, 120) || 'In-Studio';

      if (!name || !email || !phone || !message) {
        return error(400, 'All required contact inquiry fields must be provided.');
      }
      if (!EMAIL_REGEX.test(email)) {
        return error(400, 'Please provide a valid email address.');
      }

      const result = await execute(
        `INSERT INTO contact_messages (name, email, phone, service, session_type, message, status)
         VALUES (?, ?, ?, ?, ?, ?, 'unread')`,
        [name, email, phone, service, sessionType, message]
      );

      await logAuditEvent(null, name, 'SUBMIT_INQUIRY', 'CONTACT', `Inquiry submitted for ${service}`, ipAddress);
      return json(200, { success: true, messageId: result.lastInsertRowid, message: 'Inquiry received with grace.' });
    }

    // POST /api/testimonials - Submit reflection from /testimonials page
    if (pathname === '/api/testimonials' && method === 'POST') {
      const raw = body || {};
      const name = readTrimmedString(raw.name, 120);
      const reviewText = readTrimmedString(raw.reviewText, 3000);
      const serviceExperienced = readOptionalString(raw.serviceExperienced, 120) || 'Studio Session';

      if (!name || !reviewText) {
        return error(400, 'Name and reflection content are required.');
      }

      const result = await execute(
        `INSERT INTO testimonials (name, service, review, status, is_published)
         VALUES (?, ?, ?, 'pending', 0)`,
        [name, serviceExperienced, reviewText]
      );

      await logAuditEvent(null, name, 'SUBMIT_TESTIMONIAL', 'TESTIMONIALS', 'New community story submitted for review', ipAddress);
      return json(200, { success: true, testimonialId: result.lastInsertRowid, message: 'Reflection submitted for moderation.' });
    }

    // GET /api/public/settings - Public website settings
    if (pathname === '/api/public/settings' && method === 'GET') {
      const rows = await queryAll(
        "SELECT key, value FROM system_settings WHERE category IN ('general', 'contact', 'announcements')"
      );
      const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
      return json(200, { success: true, settings });
    }

    // GET /api/public/testimonials - Retrieve published community testimonials
    if (pathname === '/api/public/testimonials' && method === 'GET') {
      const rows = await queryAll(
        `SELECT id, name, role, service, review, created_at
         FROM testimonials
         WHERE status = 'approved' AND is_published = 1
         ORDER BY id ASC`
      );
      return json(200, { success: true, testimonials: rows });
    }

    // GET /api/public/content - Retrieve published sanctuary blog/awareness entries
    if (pathname === '/api/public/content' && method === 'GET') {
      const rows = await queryAll(
        `SELECT id, title, slug, category, excerpt, content, tags, created_at
         FROM content_entries
         WHERE status = 'published'
         ORDER BY id ASC`
      );
      return json(200, { success: true, entries: rows });
    }

    // =======================================================================
    // 2. AUTHENTICATION ENDPOINTS
    // =======================================================================

    // POST /api/auth/login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const raw = body || {};
      const username = readTrimmedString(raw.username, 150);
      const password = typeof raw.password === 'string' && raw.password.length > 0 && raw.password.length <= 256
        ? raw.password
        : null;
      if (!username || !password) {
        return error(400, 'Username and password are required.');
      }

      // 1. Rate Limiting Check
      if (await isRateLimited(username, ipAddress)) {
        return error(429, 'Account temporarily locked due to excessive failed attempts. Please wait 15 minutes.');
      }

      // 2. Fetch User Record
      const user = await queryGet('SELECT * FROM users WHERE username = ? OR email = ?', [username, username]);
      if (!user) {
        await recordLoginAttempt(username, ipAddress, false);
        return error(401, 'Invalid administrative credentials.');
      }

      if (user.status !== 'active') {
        await recordLoginAttempt(username, ipAddress, false);
        return error(403, `Account is currently ${user.status}. Please contact the Super Admin.`);
      }

      // 3. Verify Password Hash (bcrypt or legacy scrypt)
      const isValid = verifyPassword(password, user.salt, user.password_hash);
      if (!isValid) {
        await recordLoginAttempt(username, ipAddress, false);
        return error(401, 'Invalid administrative credentials.');
      }

      // 4. Successful Login
      await recordLoginAttempt(username, ipAddress, true);
      const sessionData = await createSession(user, req);

      return json(200, { success: true, ...sessionData });
    }

    // POST /api/auth/logout
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const session = await validateSession(req);
      if (session) {
        await destroySession(session.sessionId, session.userId, session.username, ipAddress);
      }
      return json(200, { success: true, message: 'Logged out successfully.' });
    }

    // GET /api/auth/me
    if (pathname === '/api/auth/me' && method === 'GET') {
      const session = await requireAuth();
      if (!session) return;
      return json(200, { success: true, user: session });
    }

    // PUT /api/auth/change-password
    if (pathname === '/api/auth/change-password' && method === 'PUT') {
      const session = await requireAuth();
      if (!session) return;

      const { currentPassword, newPassword } = body || {};
      if (
        typeof currentPassword !== 'string' ||
        typeof newPassword !== 'string' ||
        !currentPassword ||
        newPassword.length < 8 ||
        newPassword.length > 256
      ) {
        return error(400, 'New password must be between 8 and 256 characters long.');
      }

      const user = await queryGet('SELECT * FROM users WHERE id = ?', [session.userId]);
      if (!user || !verifyPassword(currentPassword, user.salt, user.password_hash)) {
        return error(400, 'Current password verification failed.');
      }

      const newHash = hashPasswordBcrypt(newPassword);
      await execute('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?', [newHash, '', session.userId]);
      await logAuditEvent(session.userId, session.username, 'CHANGE_PASSWORD', 'SECURITY', 'Updated administrator password', ipAddress);

      return json(200, { success: true, message: 'Password updated successfully.' });
    }

    // =======================================================================
    // 3. ADMIN DASHBOARD & SYSTEM HEALTH
    // =======================================================================

    // GET /api/admin/dashboard
    if (pathname === '/api/admin/dashboard' && method === 'GET') {
      const session = await requireAuth();
      if (!session) return;

      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .replace('T', ' ')
        .slice(0, 19);

      const userStats = await queryGet(
        `SELECT 
           COUNT(*) as total,
           SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
           SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as recent
         FROM users`,
        [sevenDaysAgo]
      );

      const contentStats = await queryGet(
        `SELECT 
           COUNT(*) as total,
           SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
           SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft
         FROM content_entries`
      );

      const messageStats = await queryGet(
        `SELECT 
           COUNT(*) as total,
           SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) as unread,
           SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved
         FROM contact_messages`
      );

      const testimonialStats = await queryGet(
        `SELECT 
           COUNT(*) as total,
           SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
           SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved
         FROM testimonials`
      );

      const recentActivities = await queryAll(
        `SELECT id, username, action, module, details, created_at, ip_address
         FROM audit_logs
         ORDER BY created_at DESC
         LIMIT 8`
      );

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
          database: getDatabaseMode(),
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
      const session = await requireAuth(['super_admin', 'admin']);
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

      const users = await queryAll(query, params);
      return json(200, { success: true, users });
    }

    // POST /api/admin/users
    if (pathname === '/api/admin/users' && method === 'POST') {
      const session = await requireAuth(['super_admin']);
      if (!session) return;

      const raw = body || {};
      const username = readTrimmedString(raw.username, 80);
      const email = readTrimmedString(raw.email, 180);
      const password = typeof raw.password === 'string' ? raw.password.trim() : '';
      const role = raw.role ? String(raw.role).trim() : 'admin';
      const status = raw.status ? String(raw.status).trim() : 'active';
      const fullName = readOptionalString(raw.fullName, 120);

      if (!username || !email || !password) {
        return error(400, 'Username, email, and initial password are required.');
      }
      if (!EMAIL_REGEX.test(email)) {
        return error(400, 'Please provide a valid email address.');
      }
      if (password.length < 8 || password.length > 256) {
        return error(400, 'Password must be between 8 and 256 characters long.');
      }
      if (!VALID_USER_ROLES.has(role)) {
        return error(400, 'Invalid administrative role specified.');
      }
      if (!VALID_USER_STATUSES.has(status)) {
        return error(400, 'Invalid account status specified.');
      }
      if (fullName === null) {
        return error(400, 'Full name exceeds maximum length.');
      }

      const existing = await queryGet('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
      if (existing) {
        return error(400, 'Username or email already in use.');
      }

      const hash = hashPasswordBcrypt(password);
      const result = await execute(
        `INSERT INTO users (username, email, password_hash, salt, role, status, full_name)
         VALUES (?, ?, ?, '', ?, ?, ?)`,
        [username, email, hash, role, status, fullName]
      );

      await logAuditEvent(session.userId, session.username, 'CREATE_USER', 'USERS', `Created user ${username} (${role})`, ipAddress);
      return json(201, { success: true, userId: result.lastInsertRowid, message: `User ${username} created.` });
    }

    // PUT /api/admin/users/:id
    const userMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
    if (userMatch && method === 'PUT') {
      const targetUserId = parseInt(userMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const targetUser = await queryGet('SELECT * FROM users WHERE id = ?', [targetUserId]);
      if (!targetUser) return error(404, 'User not found.');

      if (targetUser.role === 'super_admin' && session.role !== 'super_admin') {
        return error(403, 'Only a Super Admin can modify another Super Admin account.');
      }

      const raw = body || {};
      const nextEmail = raw.email !== undefined ? readTrimmedString(raw.email, 180) : targetUser.email;
      const nextRole = raw.role !== undefined ? String(raw.role).trim() : targetUser.role;
      const nextStatus = raw.status !== undefined ? String(raw.status).trim() : targetUser.status;
      const nextFullName = raw.fullName !== undefined ? readOptionalString(raw.fullName, 120) : targetUser.full_name;

      if (!nextEmail || !EMAIL_REGEX.test(nextEmail)) {
        return error(400, 'Please provide a valid email address.');
      }
      if (!VALID_USER_ROLES.has(nextRole)) {
        return error(400, 'Invalid administrative role specified.');
      }
      if (nextRole === 'super_admin' && session.role !== 'super_admin') {
        return error(403, 'Only a Super Admin can assign the super_admin role.');
      }
      if (!VALID_USER_STATUSES.has(nextStatus)) {
        return error(400, 'Invalid account status specified.');
      }
      if (nextFullName === null) {
        return error(400, 'Full name exceeds maximum length.');
      }

      let updateQuery = 'UPDATE users SET email = ?, role = ?, status = ?, full_name = ?';
      const params = [nextEmail, nextRole, nextStatus, nextFullName || ''];

      if (raw.password !== undefined && raw.password !== null && String(raw.password).trim() !== '') {
        const trimmedPwd = String(raw.password).trim();
        if (trimmedPwd.length < 8 || trimmedPwd.length > 256) {
          return error(400, 'New password must be between 8 and 256 characters long.');
        }
        const newHash = hashPasswordBcrypt(trimmedPwd);
        updateQuery += ', password_hash = ?, salt = ?';
        params.push(newHash, '');
      }

      updateQuery += ' WHERE id = ?';
      params.push(targetUserId);

      await execute(updateQuery, params);
      await logAuditEvent(session.userId, session.username, 'UPDATE_USER', 'USERS', `Modified user #${targetUserId} (${targetUser.username})`, ipAddress);

      return json(200, { success: true, message: `User #${targetUserId} updated.` });
    }

    // DELETE /api/admin/users/:id
    if (userMatch && method === 'DELETE') {
      const targetUserId = parseInt(userMatch[1], 10);
      const session = await requireAuth(['super_admin']);
      if (!session) return;

      if (session.userId === targetUserId) {
        return error(400, 'Security constraint: Cannot delete your own active administrative account.');
      }

      const targetUser = await queryGet('SELECT username FROM users WHERE id = ?', [targetUserId]);
      if (!targetUser) return error(404, 'User not found.');

      await execute('DELETE FROM users WHERE id = ?', [targetUserId]);
      await logAuditEvent(session.userId, session.username, 'DELETE_USER', 'USERS', `Deleted user account #${targetUserId} (${targetUser.username})`, ipAddress);

      return json(200, { success: true, message: `User account #${targetUserId} deleted.` });
    }

    // =======================================================================
    // 5. CONTENT MANAGEMENT
    // =======================================================================

    // GET /api/admin/content
    if (pathname === '/api/admin/content' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin', 'content_manager']);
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

      const content = await queryAll(query, params);
      return json(200, { success: true, content });
    }

    // POST /api/admin/content
    if (pathname === '/api/admin/content' && method === 'POST') {
      const session = await requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const raw = body || {};
      const title = readTrimmedString(raw.title, 250);
      const category = readTrimmedString(raw.category, 80);
      const content = readTrimmedString(raw.content, 50000);
      const excerpt = readOptionalString(raw.excerpt, 1000);
      const tags = readOptionalString(raw.tags, 500);
      const status = raw.status !== undefined ? String(raw.status).trim() : 'draft';

      if (!title || !category || !content) {
        return error(400, 'Title, category, and content are required.');
      }
      if (!VALID_CONTENT_STATUSES.has(status)) {
        return error(400, 'Invalid content status specified.');
      }
      if (excerpt === null || tags === null) {
        return error(400, 'Excerpt or tags field exceeds maximum length.');
      }

      const slugSource = typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug : title;
      const autoSlug = slugSource.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `entry-${Date.now()}`;
      const result = await execute(
        `INSERT INTO content_entries (title, slug, category, excerpt, content, status, tags, author_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, autoSlug, category, excerpt, content, status, tags, session.userId]
      );

      await logAuditEvent(session.userId, session.username, 'CREATE_CONTENT', 'CONTENT', `Created article: "${title}"`, ipAddress);
      return json(201, { success: true, contentId: result.lastInsertRowid, message: 'Content created successfully.' });
    }

    // PUT /api/admin/content/:id
    const contentMatch = pathname.match(/^\/api\/admin\/content\/(\d+)$/);
    if (contentMatch && method === 'PUT') {
      const contentId = parseInt(contentMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const raw = body || {};
      const status = raw.status !== undefined ? String(raw.status).trim() : null;
      if (status !== null && !VALID_CONTENT_STATUSES.has(status)) {
        return error(400, 'Invalid content status specified.');
      }

      const title = raw.title !== undefined ? readTrimmedString(raw.title, 250) : null;
      const category = raw.category !== undefined ? readTrimmedString(raw.category, 80) : null;
      const content = raw.content !== undefined ? readTrimmedString(raw.content, 50000) : null;
      const slug = raw.slug !== undefined ? readOptionalString(raw.slug, 200) : null;
      const excerpt = raw.excerpt !== undefined ? readOptionalString(raw.excerpt, 1000) : null;
      const tags = raw.tags !== undefined ? readOptionalString(raw.tags, 500) : null;

      if (
        (raw.title !== undefined && title === null) ||
        (raw.category !== undefined && category === null) ||
        (raw.content !== undefined && content === null) ||
        (raw.slug !== undefined && slug === null) ||
        (raw.excerpt !== undefined && excerpt === null) ||
        (raw.tags !== undefined && tags === null)
      ) {
        return error(400, 'Invalid or oversized content fields provided.');
      }

      const result = await execute(
        `UPDATE content_entries 
         SET title = COALESCE(?, title),
             slug = COALESCE(?, slug),
             category = COALESCE(?, category),
             excerpt = COALESCE(?, excerpt),
             content = COALESCE(?, content),
             status = COALESCE(?, status),
             tags = COALESCE(?, tags),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [title, slug || null, category, excerpt, content, status, tags, contentId]
      );

      if (result.changes === 0) {
        return error(404, 'Content entry not found.');
      }

      await logAuditEvent(session.userId, session.username, 'UPDATE_CONTENT', 'CONTENT', `Updated article #${contentId}`, ipAddress);
      return json(200, { success: true, message: 'Content updated successfully.' });
    }

    // DELETE /api/admin/content/:id
    if (contentMatch && method === 'DELETE') {
      const contentId = parseInt(contentMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin', 'content_manager']);
      if (!session) return;

      const result = await execute('DELETE FROM content_entries WHERE id = ?', [contentId]);
      if (result.changes === 0) {
        return error(404, 'Content entry not found.');
      }
      await logAuditEvent(session.userId, session.username, 'DELETE_CONTENT', 'CONTENT', `Deleted article #${contentId}`, ipAddress);
      return json(200, { success: true, message: 'Content deleted.' });
    }

    // =======================================================================
    // 6. CONTACT & FEEDBACK INQUIRIES
    // =======================================================================

    // GET /api/admin/messages
    if (pathname === '/api/admin/messages' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin', 'support_manager']);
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

      const messages = await queryAll(query, params);
      return json(200, { success: true, messages });
    }

    // PUT /api/admin/messages/:id
    const messageMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
    if (messageMatch && method === 'PUT') {
      const msgId = parseInt(messageMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      const raw = body || {};
      const status = raw.status !== undefined ? String(raw.status).trim() : null;
      if (status !== null && !VALID_MESSAGE_STATUSES.has(status)) {
        return error(400, 'Invalid inquiry status specified.');
      }
      const notes = raw.notes !== undefined ? readOptionalString(raw.notes, 5000) : null;
      if (raw.notes !== undefined && notes === null) {
        return error(400, 'Inquiry notes must be a string within 5000 characters.');
      }

      const result = await execute(
        'UPDATE contact_messages SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ?',
        [status, notes, msgId]
      );
      if (result.changes === 0) {
        return error(404, 'Message not found.');
      }

      const auditDetail = status ? `Updated inquiry #${msgId} to [${status}]` : `Updated notes on inquiry #${msgId}`;
      await logAuditEvent(session.userId, session.username, 'UPDATE_MESSAGE', 'SUPPORT', auditDetail, ipAddress);
      return json(200, { success: true, message: 'Message updated.' });
    }

    // DELETE /api/admin/messages/:id
    if (messageMatch && method === 'DELETE') {
      const msgId = parseInt(messageMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      const result = await execute('DELETE FROM contact_messages WHERE id = ?', [msgId]);
      if (result.changes === 0) {
        return error(404, 'Message not found.');
      }
      await logAuditEvent(session.userId, session.username, 'DELETE_MESSAGE', 'SUPPORT', `Deleted inquiry #${msgId}`, ipAddress);
      return json(200, { success: true, message: 'Message deleted.' });
    }

    // =======================================================================
    // 7. TESTIMONIAL MODERATION
    // =======================================================================

    // GET /api/admin/testimonials
    if (pathname === '/api/admin/testimonials' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin', 'support_manager', 'content_manager']);
      if (!session) return;

      const testimonials = await queryAll('SELECT * FROM testimonials ORDER BY created_at DESC');
      return json(200, { success: true, testimonials });
    }

    // PUT /api/admin/testimonials/:id
    const testimonialMatch = pathname.match(/^\/api\/admin\/testimonials\/(\d+)$/);
    if (testimonialMatch && method === 'PUT') {
      const testId = parseInt(testimonialMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin', 'support_manager', 'content_manager']);
      if (!session) return;

      const raw = body || {};
      const status = raw.status !== undefined ? String(raw.status).trim() : null;
      if (status !== null && !VALID_TESTIMONIAL_STATUSES.has(status)) {
        return error(400, 'Invalid testimonial moderation status specified.');
      }

      const result = await execute(
        'UPDATE testimonials SET status = COALESCE(?, status), is_published = COALESCE(?, is_published) WHERE id = ?',
        [status, raw.isPublished !== undefined ? (raw.isPublished ? 1 : 0) : null, testId]
      );
      if (result.changes === 0) {
        return error(404, 'Testimonial not found.');
      }

      await logAuditEvent(session.userId, session.username, 'MODERATE_TESTIMONIAL', 'TESTIMONIALS', `Updated testimonial #${testId} to [${status || 'unchanged'}]`, ipAddress);
      return json(200, { success: true, message: 'Testimonial status updated.' });
    }

    // DELETE /api/admin/testimonials/:id
    if (testimonialMatch && method === 'DELETE') {
      const testId = parseInt(testimonialMatch[1], 10);
      const session = await requireAuth(['super_admin', 'admin', 'support_manager']);
      if (!session) return;

      const result = await execute('DELETE FROM testimonials WHERE id = ?', [testId]);
      if (result.changes === 0) {
        return error(404, 'Testimonial not found.');
      }
      await logAuditEvent(session.userId, session.username, 'DELETE_TESTIMONIAL', 'TESTIMONIALS', `Deleted testimonial #${testId}`, ipAddress);
      return json(200, { success: true, message: 'Testimonial deleted.' });
    }

    // =======================================================================
    // 8. SYSTEM SETTINGS & WEBSITE CONFIGURATION
    // =======================================================================

    // GET /api/admin/settings
    if (pathname === '/api/admin/settings' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const settings = await queryAll('SELECT * FROM system_settings ORDER BY category, key');
      return json(200, { success: true, settings });
    }

    // PUT /api/admin/settings
    if (pathname === '/api/admin/settings' && method === 'PUT') {
      const session = await requireAuth(['super_admin', 'admin']);
      if (!session) return;

      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return error(400, 'Invalid settings payload.');
      }

      const entries = Object.entries(body);
      if (entries.length === 0) {
        return error(400, 'No settings fields supplied.');
      }

      for (const [k, v] of entries) {
        if (!/^[a-zA-Z0-9_]{1,100}$/.test(k)) {
          return error(400, `Invalid setting key format: ${k}`);
        }
        if (v !== null && v !== undefined && String(v).length > 2000) {
          return error(400, `Setting value exceeds maximum length for key: ${k}`);
        }
      }

      const upsertSql = `
        INSERT INTO system_settings (key, value, updated_at) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `;

      for (const [k, v] of entries) {
        await execute(upsertSql, [k, v === null || v === undefined ? '' : String(v)]);
      }

      await logAuditEvent(session.userId, session.username, 'UPDATE_SETTINGS', 'SYSTEM', `Updated ${entries.length} settings`, ipAddress);
      return json(200, { success: true, message: 'Settings saved successfully.' });
    }

    // =======================================================================
    // 9. SECURITY AUDIT LOGS & ACTIVE SESSIONS
    // =======================================================================

    // GET /api/admin/audit-logs
    if (pathname === '/api/admin/audit-logs' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const module = urlObj.searchParams.get('module') || '';
      let query = 'SELECT * FROM audit_logs WHERE 1=1';
      const params = [];

      if (module) {
        query += ' AND module = ?';
        params.push(module);
      }
      query += ' ORDER BY created_at DESC LIMIT 100';

      const logs = await queryAll(query, params);
      return json(200, { success: true, logs });
    }

    // GET /api/admin/active-sessions
    if (pathname === '/api/admin/active-sessions' && method === 'GET') {
      const session = await requireAuth(['super_admin']);
      if (!session) return;

      const now = new Date().toISOString();
      const sessions = await queryAll(
        `SELECT s.id, s.role, s.created_at, s.expires_at, s.user_agent, s.ip_address, u.username, u.full_name
         FROM sessions s
         JOIN users u ON s.user_id = u.id
         WHERE s.expires_at > ?
         ORDER BY s.created_at DESC`,
        [now]
      );

      return json(200, { success: true, sessions });
    }

    // DELETE /api/admin/active-sessions/:id
    const sessionMatch = pathname.match(/^\/api\/admin\/active-sessions\/([a-zA-Z0-9_-]+)$/);
    if (sessionMatch && method === 'DELETE') {
      const targetSessionId = sessionMatch[1];
      const session = await requireAuth(['super_admin']);
      if (!session) return;

      const result = await execute('DELETE FROM sessions WHERE id = ?', [targetSessionId]);
      if (result.changes === 0) {
        return error(404, 'Session not found.');
      }
      await logAuditEvent(session.userId, session.username, 'REVOKE_SESSION', 'SECURITY', `Revoked active session ${targetSessionId}`, ipAddress);
      return json(200, { success: true, message: 'Session revoked.' });
    }

    // GET /api/admin/login-history
    if (pathname === '/api/admin/login-history' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const attempts = await queryAll('SELECT * FROM login_attempts ORDER BY attempted_at DESC LIMIT 50');
      return json(200, { success: true, attempts });
    }

    // =======================================================================
    // 10. ANALYTICS & EXPORT
    // =======================================================================

    // GET /api/admin/analytics
    if (pathname === '/api/admin/analytics' && method === 'GET') {
      const session = await requireAuth(['super_admin', 'admin']);
      if (!session) return;

      const messagesByService = await queryAll(
        `SELECT service, COUNT(*) as count 
         FROM contact_messages 
         GROUP BY service 
         ORDER BY count DESC`
      );

      const messagesByStatus = await queryAll(
        `SELECT status, COUNT(*) as count 
         FROM contact_messages 
         GROUP BY status`
      );

      const auditByModule = await queryAll(
        `SELECT module, COUNT(*) as count 
         FROM audit_logs 
         GROUP BY module 
         ORDER BY count DESC`
      );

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
    if (isSchemaMissingError(err)) {
      return error(
        503,
        'Database schema is not initialized. Run controlled database migration/initialization before serving requests.',
        { code: 'DB_NOT_INITIALIZED' }
      );
    }
    if (typeof err?.message === 'string' && /UNIQUE constraint failed/i.test(err.message)) {
      return error(409, 'A record with that unique value already exists.');
    }
    console.error('Unhandled API Exception:', err?.message || 'Unknown error');
    return error(500, 'Internal Server Error.');
  }
}
