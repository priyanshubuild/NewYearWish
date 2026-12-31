# New Year 2027 Wish Site

**Live site:** [ny.priyanshugupta.com](https://ny.priyanshugupta.com)

Send private, time-locked New Year 2027 wishes that stay sealed until **12:00 AM on January 1, 2027** in the viewer's local time zone, then reveal with full-screen interactive animations on pure black.

## Features
- **Bold obsidian countdown** — glass-tile clock synced to the viewer's local midnight (`Asia/Kolkata`, `America/New_York`, `Pacific/Auckland`, and any IANA timezone via Cloudflare's `cf.timezone`).
- **Quick wish pop-up** — recipient name, optional sender name, message (up to 300 characters, Unicode/Hindi supported), curated one-tap wishes with shuffle, and live animated preview.
- **Interactive themes**
  - **Spider-Man in Dots** — 84k-dot 2D particle reveal with director camera & touch pinch/double-tap zoom
  - **Doom in Dots** — WebGL dot sculpture (local asset, split into `12.55 MiB` chunks for Cloudflare Workers limits)
  - **Wish Bouquet** — handwritten letter folding into a bouquet *(local-only, gitignored)*
  - **Fireworks** — Canvas 2D hanabi shell with live code display
  - **Dahlia Bouquet** — WebGL parametric petal bouquet with orbit, pinch zoom, and double-tap reset
- **Private sharing & return wishes** — copy link or share directly on WhatsApp, save created links in `localStorage` ("My wishes"), and send one-tap "Wish back" replies.
- **Mobile & touch ready** — responsive safe-area layout, pinch-to-zoom, drag/pan, double-tap zoom/reset, and `prefers-reduced-motion` support.

## Stack
- **Frontend:** React 19, TypeScript, Vite, Motion
- **Backend:** Cloudflare Workers + D1 (`WITHOUT ROWID` SQLite schema)
- **Security:** Cloudflare Turnstile, strict security headers, zero-D1-write rate limiting

## Security & Privacy
- No user accounts, tracking cookies, or ads.
- Every wish link uses an 8-character crypto-random slug with `noindex, nofollow, noarchive`, `no-store`, and `Referrer-Policy: no-referrer`.
- Strict plain-text rendering (zero `dangerouslySetInnerHTML`), link blocking, `4 KB` request body cap, and D1 prepared statements throughout.
- Server-side Turnstile verification on wish creation and constant-time (`timingSafeEqual`) token auth for admin moderation endpoints.
- Never commit secrets — store `TURNSTILE_SECRET_KEY` and `ADMIN_TOKEN` via `wrangler secret put`.

## Local Development
```bash
npm install
npm run db:init:local
npm run dev:worker   # http://127.0.0.1:8787
npm run dev          # http://localhost:5173 (proxies /api to :8787)
```

### Scripts
- `npm run build` — type-check and build production bundle (`dist/`)
- `npm run verify` — verify timezone unlock instants, validation rules, and live local API
- `npm run db:export` — export remote D1 database backup (`npm run db:export:local` for local)

## Deployment (Cloudflare Workers + D1)
See [DEPLOY.md](DEPLOY.md) and [TODO-LAUNCH.md](TODO-LAUNCH.md) for the full checklist. Quick reference:
```bash
npx wrangler login
npx wrangler d1 create nywish-db
npx wrangler d1 execute nywish-db --remote --file=./schema.sql
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put ADMIN_TOKEN
npm run build
npx wrangler deploy
```

> **Note:** Flip `UNLOCK_FOR_TESTING = "false"` in `wrangler.toml` and redeploy before the midnight launch.

## Credits & Licensing
- **Dahlia Bouquet & Fireworks in Code** — MIT License (`public/animations/dahlia/LICENSE.txt`, `public/animations/fireworks/LICENSE.txt`)
- **DOOM, in dots** — Code MIT License; 3D model "Victor von Doom" by Little Cammie (CC BY 4.0) (`public/animations/doom-in-dots/LICENSE.txt`)
- **React, Vite, TypeScript, Motion** — MIT / Apache-2.0
