# Pause & Vibe — The Healing Studio

> **A holistic sanctuary of contemplative yoga, acoustic sound therapy, and subtle energy awareness.**  
> Guided by Lead Practitioner **Fatema Noorani** (Yoga Instructor, Garbha Sanskar Coach, Chakra Healer, Sound Therapist & Yogic Nutritionist).

---

## 🌿 Architectural Overview

**Pause & Vibe** is a full-stack, production-grade wellness web application engineered with modern web standards, genuine server-side authentication, a persistent SQLite database (WAL mode), 3D interactive somatic anatomy, and a complete acoustic sound healing suite with persistent background playback.

```
pause-and-vibe/
├── public/                 # Static assets, 3D GLTF models, Draco decoders, vector artwork
│   ├── assets/             # Master images, artwork SVGs, branded illustrations
│   ├── draco/              # WebAssembly Draco geometry decoders
│   └── models/             # High-precision 3D anatomical silhouette (male.glb)
├── server/                 # Persistent backend & REST API engine
│   ├── api.js              # REST API router (public, auth, admin, audio catalogue)
│   ├── auth.js             # Authentication engine (bcrypt cost 12, sessions, rate limiting)
│   ├── db.js               # Node.js 24 native SQLite (DatabaseSync) layer & schema
│   ├── index.js            # Standalone production HTTP server (serves dist/ & /api)
│   └── vitePlugin.js       # Vite development API middleware integration
├── src/                    # Frontend React 18 client application
│   ├── admin/              # Isolated Administrative Panel (scoped under .pv-admin-*)
│   │   ├── modules/        # 9 admin modules (Dashboard, Users, Audio, Content, etc.)
│   │   ├── AdminApp.jsx    # Admin layout shell, RBAC router & toast notifications
│   │   └── AdminLogin.jsx  # Dark branded admin authentication view
│   ├── components/         # Reusable sanctuary components
│   │   ├── AudioMiniPlayer # Persistent bottom player with expanded full-screen mode
│   │   ├── ChakraExplorer  # 7-center subtle energy interactive explorer
│   │   ├── EmotionalBodyMap# 360° Three.js 3D somatics & regional emotional holding
│   │   ├── SoundLibrary    # Sound Healing Library catalogue & hero player
│   │   └── ...             # Header, Footer, HeroContent, MeditationArtwork
│   ├── context/            # Global application state (AudioPlayerContext)
│   ├── pages/              # 14 sanctuary page views (Explore, About, Services, etc.)
│   └── router/             # Lightweight custom client-side router
└── scripts/                # Automated verification suites & admin management tools
```

---

## ✨ Core Features

### 1. Public Sanctuary Experience
- **14 Verified Routes:**
  - `/` — Sanctuary Home (framed hero, energy centers, studio reflections)
  - `/about` — Founder background, yogic lineage, and studio philosophy
  - `/services` & subroutes (`/services/chakra-healing`, `/services/sound-healing`, `/services/yoga`, `/services/meditation`, `/services/ayurvedic-nutrition`)
  - `/explore` & submodules (`/explore/emotional-body-map`, `/explore/sound-library`)
  - `/awareness` — Sanctuary articles, breathwork, and mindfulness curriculum
  - `/testimonials` — Authenticated community stories and submission portal
  - `/contact` — Direct concierge channels, session reservations, and inquiry form
- **7 Hero Chakras:** Interactive energy centers with authentic Sanskrit nomenclature (*Muladhara* to *Sahasrara*), solfeggio healing frequencies, and visual glow states.
- **3D Somatic Anatomy Explorer:** 360-degree interactive anatomical silhouette powered by Three.js and Draco WebAssembly decompression, mapping chronic emotional tension across 7 primary body zones.

### 2. Sound Healing & Vibration Library
- **7-Track Master Catalogue:**
  1. **396 Hz Liberation from Fear** — *Source Vibrations* (4:45)
  2. **Dhyāna** — *Elof Sunflower* (4:22)
  3. **Deep Theta 7 Hz, Pt. 10 (Revised)** — *Steven Halpern* (5:18)
  4. **528 Hz DNA Repair Frequency** — *Yevhenii Khonin* (1:12:03)
  5. **417 Hz Solfeggio Frequency** — *Sound Healing Vibes* (1:00:00)
  6. **396 Hz Destroy Unconscious Blockages and Negativity** — *Music Body and Spirit* (41:59)
  7. **OM Chanting at 432Hz** — *Meditative Mind* (29:49)
- **Persistent Mini-Player:** Floats unobtrusively at the bottom of the viewport. Continuous playback without interruption when navigating between library categories or across sanctuary subpages.
- **Dual Playback Engine:** Supports direct HTML5 streaming for authorized files, official streaming/embed links for copyrighted recordings, and an authentic Web Audio API harmonic bowl synthesizer generating pure solfeggio sine/overtone waves.
- **Full Player Controls:** Play/pause, track seek, timeline slider, volume & mute, speed controls (0.75x–2x), shuffle, repeat (off/all/one), favorites, and official channel links.

### 3. Administrator Panel (`/admin`)
- **Strict Visual Isolation:** All administrative styling is isolated under `.pv-admin-*` to eliminate any global CSS bleeding into public sanctuary pages.
- **9 Administrative Modules:**
  - `DashboardView` — Real-time telemetry, inquiries KPI, pending reflections, studio health
  - `TracksView` — Audio library catalogue CRUD, media uploads, publish toggles, featured tracks
  - `MessagesView` — Contact inquiries management, status workflow, internal notes
  - `TestimonialsView` — Community reflection moderation queue (approve/publish/delete)
  - `ContentView` — Sanctuary awareness articles, breathwork guides, retreat announcements
  - `WebsiteView` — Studio hours, concierge phone/WhatsApp, emergency contact numbers
  - `UsersView` — Team access management, account creation, role editing, account suspension
  - `SecurityView` — Audit trail viewer, active sessions manager with one-click revocation
  - `SettingsView` — Maintenance mode toggle, session timeouts, backup controls
- **Server-Side RBAC:** Role-based clearance enforced on every API route (`super_admin`, `admin`, `content_manager`, `support_manager`).
- **Defense in Depth:** Rate limiting (max 5 failed attempts per 15 min per IP/user), bcrypt cost factor 12 hashing, and 256-bit cryptographically secure session tokens stored exclusively as SHA-256 hashes.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** >= 20.0.0 (Node.js 22+ or 24 recommended for native `node:sqlite`)
- **npm** >= 9.0.0

### Installation
```bash
# Clone the repository
git clone https://github.com/PXTsec26-xc/PauseAndVibe.git
cd PauseAndVibe

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
```

### Development Server
```bash
npm run dev
```
Starts the Vite development server with the integrated API backend middleware on `http://localhost:5173`.

### Production Build & Standalone Server
```bash
# Compile optimized production bundle
npm run build

# Start production server
npm start
```
Starts the standalone Node.js production HTTP server on port 5173 (or configured `PORT`) serving static assets from `dist/` and handling all `/api/*` endpoints.

---

## 🧪 Verification & Testing Suites

Pause & Vibe includes comprehensive non-destructive test suites verifying audio streaming, authentication, database persistence, and API access:

```bash
# Run all verification suites
npm test

# Run Sound Healing Library test suite (28/28 checks)
npm run test:sound

# Run comprehensive system verification audit (33/33 checks)
npm run test:audit

# Run isolated in-memory authentication suite (10/10 checks)
npm run test:auth
```

---

## 🔒 Security & Privacy Policy

- **No Plaintext Passwords:** Passwords are never logged, displayed, or stored in plaintext. Hashing utilizes bcryptjs with cost factor 12.
- **Hashed Session Tokens:** Active session tokens use 256 bits of cryptographic entropy and are stored in SQLite strictly as one-way SHA-256 hashes.
- **Rate Limiting:** Protects `/api/auth/login` against brute-force attacks by locking accounts after 5 consecutive failed attempts for 15 minutes.
- **Production Database Isolation:** SQLite database files (`data/*.db`), WAL journals, and backups are strictly excluded from source control via `.gitignore`.
- **Copyright & Ethical Audio Notice:** Sound recordings remain the intellectual property of their respective creators. Where direct redistributable files are not licensed, verified official artist streaming links and embed options are provided.

---

## 📄 License & Credits

- **Founder & Lead Practitioner:** Fatema Noorani
- **Design & Identity:** Pause & Vibe Sanctuary Design System
- **Engineered by:** NiyatiSharma (PXT)
- **License:** Proprietary / All Rights Reserved
