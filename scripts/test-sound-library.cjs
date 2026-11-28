/**
 * Pause & Vibe - Sound Healing Library Verification Test Suite
 * Exhaustively tests:
 * 1. 7 exact tracks metadata (titles, artists, durations, frequencies)
 * 2. Public API endpoint /api/public/tracks & filters
 * 3. Admin RBAC protection on audio management endpoints
 * 4. Admin CRUD operations for tracks (isolated test record)
 * 5. Media upload endpoint /api/admin/tracks/upload
 * 6. Artwork SVGs presence and integrity
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function runSoundLibraryTests() {
  console.log('================================================================');
  console.log('  PAUSE & VIBE | SOUND HEALING LIBRARY VERIFICATION SUITE');
  console.log('================================================================\n');

  const { handleApiRequest } = await import('../server/api.js');
  const { db } = await import('../server/db.js');

  let passed = 0;
  let total = 0;

  function assertCheck(label, condition, details) {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] ${label}: ${details}`);
    } else {
      console.log(`  [FAIL] ${label}: ${details}`);
    }
  }

  function makeReq(method, pathname, body = null, headers = {}) {
    return new Promise((resolve) => {
      const urlObj = new URL(`http://localhost:5173${pathname}`);
      const req = {
        method,
        url: pathname,
        headers: {
          'host': 'localhost:5173',
          'user-agent': 'PauseVibe-SoundTester/1.0',
          'x-forwarded-for': '127.0.0.1',
          ...headers
        },
        socket: { remoteAddress: '127.0.0.1' }
      };

      let statusCode = 200;
      let resHeaders = {};
      let responseBody = '';

      const res = {
        setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
        writeHead(code, h) { statusCode = code; if (h) Object.assign(resHeaders, h); },
        get statusCode() { return statusCode; },
        set statusCode(code) { statusCode = code; },
        end(data) {
          if (data) responseBody += data;
          let parsed = null;
          try { parsed = JSON.parse(responseBody); } catch {}
          resolve({ status: statusCode, headers: resHeaders, body: parsed, raw: responseBody });
        }
      };

      handleApiRequest(req, res, urlObj, body);
    });
  }

  // -------------------------------------------------------------------------
  // 1. PUBLIC API & 7 EXACT TRACKS VERIFICATION
  // -------------------------------------------------------------------------
  console.log('--- 1. Testing Public Catalogue & 7 Exact Tracks ---');

  const pubRes = await makeReq('GET', '/api/public/tracks');
  assertCheck('Public API Endpoint', pubRes.status === 200 && pubRes.body.success, 'GET /api/public/tracks returned 200');

  const tracks = pubRes.body?.tracks || [];
  assertCheck('Seven Tracks Seeded', tracks.length >= 7, `Found ${tracks.length} tracks in catalogue`);

  const expectedTracks = [
    { title: '396 Hz Liberation from Fear', artist: 'Source Vibrations', duration: '4:45' },
    { title: 'Dhyāna', artist: 'Elof Sunflower', duration: '4:22' },
    { title: 'Deep Theta 7 Hz, Pt. 10 (Revised)', artist: 'Steven Halpern', duration: '5:18' },
    { title: '528 Hz DNA Repair Frequency', artist: 'Yevhenii Khonin', duration: '1:12:03' },
    { title: '417 Hz Solfeggio Frequency', artist: 'Sound Healing Vibes', duration: '1:00:00' },
    { title: '396 Hz Destroy Unconscious Blockages and Negativity', artist: 'Music Body and Spirit', duration: '41:59' },
    { title: 'OM Chanting at 432Hz', artist: 'Meditative Mind', duration: '29:49' }
  ];

  expectedTracks.forEach((exp, idx) => {
    const found = tracks.find(t => t.title.toLowerCase() === exp.title.toLowerCase() && t.artist.toLowerCase() === exp.artist.toLowerCase());
    assertCheck(
      `Track #${idx + 1} Exact Match`,
      !!found && found.duration === exp.duration,
      found ? `"${found.title}" by ${found.artist} (${found.duration}) verified` : `Missing ${exp.title}`
    );
  });

  // Filter test
  const solfeggioRes = await makeReq('GET', '/api/public/tracks?category=Solfeggio%20Frequencies');
  const solfeggioTracks = solfeggioRes.body?.tracks || [];
  assertCheck('Category Filter (Solfeggio)', solfeggioTracks.length >= 4, `Found ${solfeggioTracks.length} Solfeggio tracks`);

  const freq432Res = await makeReq('GET', '/api/public/tracks?frequency=432');
  const freq432Tracks = freq432Res.body?.tracks || [];
  assertCheck('Frequency Filter (432 Hz)', freq432Tracks.length >= 2, `Found ${freq432Tracks.length} 432 Hz tracks`);

  // -------------------------------------------------------------------------
  // 2. ADMIN AUTHENTICATION & RBAC FOR AUDIO MANAGEMENT
  // -------------------------------------------------------------------------
  console.log('\n--- 2. Testing Admin RBAC Protection ---');

  // Unauthenticated access rejected
  const unauthGet = await makeReq('GET', '/api/admin/tracks');
  assertCheck('Unauthenticated Get Tracks', unauthGet.status === 401, 'Rejected with 401 Unauthorized');

  const unauthPost = await makeReq('POST', '/api/admin/tracks', { title: 'Test' });
  assertCheck('Unauthenticated Create Track', unauthPost.status === 401, 'Rejected with 401 Unauthorized');

  // Login as support_manager (should be 403 Forbidden on tracks)
  const supportLogin = await makeReq('POST', '/api/auth/login', { username: 'concierge_support', password: 'Support@Vibe2026!' });
  const sToken = supportLogin.body?.token;
  const supportTracks = await makeReq('GET', '/api/admin/tracks', null, { 'authorization': `Bearer ${sToken}` });
  assertCheck('Support Manager Forbidden from Tracks', supportTracks.status === 403, 'Rejected with 403 Forbidden');

  // Login as content_manager (allowed)
  const contentLogin = await makeReq('POST', '/api/auth/login', { username: 'content_editor', password: 'Content@Vibe2026!' });
  const cToken = contentLogin.body?.token;
  const contentTracks = await makeReq('GET', '/api/admin/tracks', null, { 'authorization': `Bearer ${cToken}` });
  assertCheck('Content Manager Access to Tracks', contentTracks.status === 200 && Array.isArray(contentTracks.body.tracks), 'Allowed with 200 OK');

  // -------------------------------------------------------------------------
  // 3. ADMIN TRACK CRUD (ISOLATED TEST RECORD)
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Testing Track CRUD & Persistence ---');

  const testTrackId = 'test_track_' + crypto.randomBytes(4).toString('hex');
  const createRes = await makeReq('POST', '/api/admin/tracks', {
    id: testTrackId,
    title: 'Automated Test Sound Healing Track',
    artist: 'Sanctuary QA Ensemble',
    duration: '07:15',
    durationSeconds: 435,
    frequency: 432,
    category: 'Meditation',
    description: 'Ephemeral test track for verification suite.',
    isFeatured: true,
    isPublished: true
  }, { 'authorization': `Bearer ${cToken}` });

  assertCheck('Admin Create Track', createRes.status === 201 && createRes.body.success, `Created test track ${testTrackId}`);

  // Verify created in DB
  const inDb = db.prepare('SELECT * FROM audio_tracks WHERE id = ?').get(testTrackId);
  assertCheck('Database Persistence Verification', !!inDb && inDb.title === 'Automated Test Sound Healing Track', 'Verified track stored in SQLite');

  // Update track
  const updateRes = await makeReq('PUT', `/api/admin/tracks/${testTrackId}`, {
    title: 'Updated Test Sound Healing Track',
    isPublished: false
  }, { 'authorization': `Bearer ${cToken}` });
  assertCheck('Admin Update Track', updateRes.status === 200 && updateRes.body.success, 'Updated track title and published state');

  // Delete test track
  const deleteRes = await makeReq('DELETE', `/api/admin/tracks/${testTrackId}`, null, { 'authorization': `Bearer ${cToken}` });
  assertCheck('Admin Delete Track', deleteRes.status === 200 && deleteRes.body.success, 'Deleted test track with confirmation');

  // Verify cleanup
  const afterDelete = db.prepare('SELECT * FROM audio_tracks WHERE id = ?').get(testTrackId);
  assertCheck('Clean Database Verification', !afterDelete, 'Test track purged from database');

  // -------------------------------------------------------------------------
  // 4. MEDIA UPLOAD ENDPOINT
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Testing Media Upload Endpoint ---');

  const testFilePayload = Buffer.from('<svg></svg>').toString('base64');
  const uploadRes = await makeReq('POST', '/api/admin/tracks/upload', {
    filename: 'test_verify_artwork.svg',
    type: 'artwork',
    data: testFilePayload
  }, { 'authorization': `Bearer ${cToken}` });

  assertCheck('Media Upload Endpoint', uploadRes.status === 200 && uploadRes.body.success, `Uploaded ${uploadRes.body?.url}`);

  // Clean up uploaded test file
  const testUploadPath = path.resolve('public/assets/artwork/test_verify_artwork.svg');
  if (fs.existsSync(testUploadPath)) {
    fs.unlinkSync(testUploadPath);
  }
  const distTestUpload = path.resolve('dist/assets/artwork/test_verify_artwork.svg');
  if (fs.existsSync(distTestUpload)) {
    fs.unlinkSync(distTestUpload);
  }

  // -------------------------------------------------------------------------
  // 5. ARTWORK INTEGRITY CHECK
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Verifying Artwork SVG Assets ---');

  const artworkFiles = [
    'track-396-liberation.svg',
    'track-dhyana.svg',
    'track-deep-theta.svg',
    'track-528-dna.svg',
    'track-417-solfeggio.svg',
    'track-396-unconscious.svg',
    'track-432-om.svg'
  ];

  artworkFiles.forEach(file => {
    const filePath = path.resolve('public/assets/artwork', file);
    const exists = fs.existsSync(filePath) && fs.statSync(filePath).size > 100;
    assertCheck(`Artwork SVG: ${file}`, exists, exists ? `Present (${fs.statSync(filePath).size} bytes)` : 'Missing');
  });

  console.log('\n================================================================');
  console.log(`  SOUND LIBRARY TEST SUMMARY: ${passed}/${total} CHECKS PASSED (${Math.round((passed/total)*100)}%)`);
  console.log('================================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runSoundLibraryTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
