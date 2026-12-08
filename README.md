# KALESH — Premium 3D Teaser Website

**Easy to learn. Impossible to predict.**

The site is a React + Vite + Tailwind front end with a Three.js / React Three Fiber card deck and GSAP ScrollTrigger storytelling. It also has an Express + MongoDB early-access signup system and a secure admin dashboard with CSV export.

---

## 1. Requirements

- Node.js 20+ (tested on Node 22)
- MongoDB, either a local install (`mongodb://127.0.0.1:27017`) or a free MongoDB Atlas cluster

## 2. Installation

```bash
# from the project root
npm run install:all
```

This installs the root tools, `server/` and `client/`.

## 3. Environment variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill it in:

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/kalesh` |
| `JWT_SECRET` | ✅ | Random string, 32+ characters. Signs admin sessions. |
| `PORT` | | API port (default `5050`) |
| `NODE_ENV` | | Set to `production` when deployed (enables secure cookies + HSTS) |
| `JWT_EXPIRES_IN` | | Admin session length (default `8h`) |
| `ADMIN_EMAIL` | | Admin login email (default `letsplaykalesh@gmail.com`) |
| `DEFAULT_COUNTRY_CODE` | | Added to 10-digit numbers typed without a code (default `91`, India) |
| `TRUST_PROXY` | | `true` when hosted behind a proxy (Render, Railway, Nginx…) |

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 4. Connecting MongoDB

**Local:** install MongoDB Community Server and keep the default URI `mongodb://127.0.0.1:27017/kalesh`.

**Atlas (cloud):**
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Under *Database Access*, create a user. Under *Network Access*, allow your IP (or `0.0.0.0/0` for hosted servers).
3. Click *Connect → Drivers* and copy the `mongodb+srv://…` string. Add `/kalesh` before the `?`, then paste it as `MONGODB_URI`.

The `registrations` and `admins` collections are created automatically.

## 5. Create the admin account

Passwords are hashed with bcrypt and stored in MongoDB. They never appear in front-end code.

```bash
npm run create-admin
# prompts for a password (min 8 characters) for letsplaykalesh@gmail.com
```

Run the same command again at any time to **reset** the password.

## 6. Running

**Development** (API on :5050, site on :5173 with hot reload):

```bash
npm run dev
```

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin

**Production** (single Node process serves the API and the built site):

```bash
npm run build
NODE_ENV=production npm start   # → http://localhost:5050
```

## 7. Admin dashboard

1. Open `/admin` and sign in with `letsplaykalesh@gmail.com` and your password.
2. The dashboard shows:
   - total registered users and total signups
   - today's and last-7-days signups
   - the most recent registrations
   - a searchable, paginated table (Name, Mobile Number, Email Address, Registration Date)
3. **Export CSV** downloads `kalesh_registrations.csv` with the columns `Name, Mobile Number, Email`, built from live database data.

Security notes:
- The session uses an httpOnly, SameSite=Strict cookie scoped to `/api/admin`.
- Every admin route checks the token and the admin role.
- Login and signup are rate-limited.
- CSV cells are protected against spreadsheet formula injection.

## 8. Brand assets

| What | Where |
|---|---|
| **Logo** | Save the original logo as `client/public/brand/kalesh-logo.png` (transparent PNG; SVG also works if you change the path in `client/src/config/site.js`). It appears in the hero, header, loader, footer, admin and on the 3D card backs. Until the file exists, a white "KALESH" wordmark is shown. |
| **Brand red** | Set `BRAND.red` in `client/src/config/site.js` to the exact hex sampled from the logo. This one value drives Tailwind (`bg-kred`, `text-kred`) and the 3D card textures. |
| **Fonts** | Luckiest Guy (headings) and Nunito (body), self-hosted via `@fontsource`. |

## 9. Uploading the promotional video

1. Put the file in `client/public/video/`, e.g. `client/public/video/kalesh-teaser.mp4` (H.264 MP4, ideally ≤ 15 MB, 1920×1080).
2. In `client/src/config/site.js` set:
   ```js
   export const VIDEO = { src: '/video/kalesh-teaser.mp4', poster: '/video/kalesh-teaser-poster.jpg' };
   ```
   A full `https://…mp4` URL also works.
3. The video autoplays muted and loops, and plays only while on screen. A "Sound on" button lets visitors unmute. The text "THE RIGHT KIND OF KALESH IS COMING..." stays on top.

## 10. Project structure

```
kalesh/
├─ package.json              # root scripts: dev, build, start, create-admin
├─ client/                   # React + Vite + Tailwind
│  ├─ public/brand/          # ← kalesh-logo.png goes here
│  ├─ public/video/          # ← teaser video goes here
│  └─ src/
│     ├─ config/site.js      # brand colour, logo, video, contact details
│     ├─ Landing.jsx         # page composition, loader, smooth scroll
│     ├─ sections/           # Hero, VideoTeaser, Teaser, Statement, Experience, Signup, Final, Footer
│     ├─ components/         # Logo, Loader, Backdrop, Header, CTAButton
│     ├─ three/              # Scene (Canvas), Deck, layouts (scroll keyframes), card textures, CSS fallback
│     ├─ hooks/              # useSceneSegment (scroll → 3D), useReveal (text reveals)
│     ├─ lib/                # gsap setup, device tiers, shared scene state, scroll helpers
│     └─ admin/              # AdminApp, Login, Dashboard, api
└─ server/                   # Express + Mongoose
   └─ src/
      ├─ index.js            # app, security headers, static hosting
      ├─ config.js · db.js
      ├─ models/             # Registration, Admin
      ├─ routes/             # /api/register, /api/admin/*
      ├─ middleware/auth.js  # JWT cookie auth + role check
      ├─ utils/              # validation, CSV
      └─ scripts/createAdmin.js
```

## 11. How the 3D experience works

- One shared WebGL canvas sits behind the page. It holds a 55-card deck, or 40 on tablets and 24 on phones.
- Each section maps its scroll position to a **keyframe layout** in `client/src/three/layouts.js`:
  hero fan → video frame → tumbling field → arc spread → helix → complete deck → orbit ring → resting decks → sunburst crown.
- Cards blend between layouts with staggered easing. They also float, react to the mouse, and lift on hover.
- **Performance:**
  - the 3D bundle is lazy-loaded and textures are generated in code (no downloads)
  - the scene adapts device pixel ratio when frames drop
  - shadows and reflections are on desktop only
  - reduced-motion users get a calm, still version
  - browsers without WebGL get lightweight CSS cards
