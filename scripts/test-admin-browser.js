/**
 * Pause & Vibe - Automated Browser Layout & Admin Panel Verification
 * Captures verification screenshots of public site and admin panel on desktop and mobile.
 * Strictly compliant: NO --no-sandbox flags used.
 */

import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleApiRequest } from '../server/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const TEST_PORT = 5174;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm'
};

// 1. Create lightweight test server serving dist/ and /api/*
function startTestServer() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

      if (urlObj.pathname.startsWith('/api')) {
        let body = null;
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
          try {
            const chunks = [];
            for await (const chunk of req) chunks.push(chunk);
            const rawBody = Buffer.concat(chunks).toString('utf8');
            if (rawBody.trim()) body = JSON.parse(rawBody);
          } catch {}
        }
        return handleApiRequest(req, res, urlObj, body);
      }

      // Static dist
      let filePath = path.join(distDir, urlObj.pathname);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        const indexHtml = path.join(distDir, 'index.html');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(indexHtml).pipe(res);
      }
    });

    server.listen(0, () => {
      const port = server.address().port;
      console.log(`[TEST_SERVER] Listening at http://localhost:${port}`);
      resolve({ server, port });
    });
  });
}

async function runBrowserTests() {
  const { server, port } = await startTestServer();
  const TEST_PORT = port;

  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--hide-scrollbars']
  });

  const page = await browser.newPage();
  const artifactDir = path.resolve(__dirname, '../public/assets');

  let sessionData = null;
  let contentUser = null;
  const { createSession, destroySession } = await import('../server/auth.js');
  const { db } = await import('../server/db.js');

  try {
    // 1. Public Homepage (Desktop 1440x900)
    console.log('Testing 1: Public Homepage preservation...');
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`http://localhost:${TEST_PORT}/`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));
    const publicScreenPath = path.join(artifactDir, 'admin_verify_public_home.png');
    await page.screenshot({ path: publicScreenPath });
    console.log('  Saved:', publicScreenPath);

    // 2. Admin Login View (Desktop 1440x900)
    console.log('Testing 2: Admin Login Screen (/admin)...');
    await page.goto(`http://localhost:${TEST_PORT}/admin`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));
    const loginScreenPath = path.join(artifactDir, 'admin_verify_login.png');
    await page.screenshot({ path: loginScreenPath });
    console.log('  Saved:', loginScreenPath);

    // 3. Create ephemeral test session for content_editor without using password in evaluate
    console.log('Testing 3: Setting up authenticated session in browser...');
    contentUser = db.prepare("SELECT * FROM users WHERE username = 'content_editor'").get();
    
    const mockReq = { headers: { 'user-agent': 'BrowserTest/1.0' }, socket: { remoteAddress: '127.0.0.1' } };
    sessionData = createSession(contentUser, mockReq);

    // Set token in localStorage and reload /admin
    await page.evaluate((authData) => {
      localStorage.setItem('pv_admin_token', authData.token);
      localStorage.setItem('pv_admin_user', JSON.stringify(authData.user));
    }, sessionData);

    await page.goto(`http://localhost:${TEST_PORT}/admin`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 800));

    // 4. Admin Dashboard View (Desktop 1440x900)
    console.log('Testing 4: Admin Dashboard View...');
    const dashboardScreenPath = path.join(artifactDir, 'admin_verify_dashboard.png');
    await page.screenshot({ path: dashboardScreenPath });
    console.log('  Saved:', dashboardScreenPath);

    // 5. Navigate to Community Stories / Testimonials
    console.log('Testing 5: Admin Testimonials View...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('.pv-admin-nav-item')).find(el => el.textContent.includes('Community Stories'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 600));
    const testimonialsScreenPath = path.join(artifactDir, 'admin_verify_testimonials.png');
    await page.screenshot({ path: testimonialsScreenPath });
    console.log('  Saved:', testimonialsScreenPath);

    // 6. Mobile View (375x812)
    console.log('Testing 6: Admin Mobile View...');
    await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
    await new Promise(r => setTimeout(r, 400));
    const mobileScreenPath = path.join(artifactDir, 'admin_verify_mobile.png');
    await page.screenshot({ path: mobileScreenPath });
    console.log('  Saved:', mobileScreenPath);

    console.log('\n[SUCCESS] All browser layout and interaction verification screenshots captured!');
  } finally {
    if (sessionData && sessionData.sessionId && contentUser) {
      destroySession(sessionData.sessionId, contentUser.id, contentUser.username, '127.0.0.1');
    }
    await browser.close();
    server.close();
  }
}

runBrowserTests().catch(err => {
  console.error('Browser test error:', err);
  process.exit(1);
});
