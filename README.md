
# New Year 2027 Wish Site

<p align="center">
  <strong>Make wishes. Seal moments. Reveal memories at midnight.</strong>
</p>

<p align="center">
  A private, interactive New Year wishing experience with time-locked messages, immersive animations, and personalized wish sharing.
</p>

<p align="center">
  <a href="https://ny.priyanshugupta.com">Live Website ↗</a>
</p>

---

## Overview

**New Year 2027 Wish Site** is an interactive web application that lets people create and privately share personalized New Year wishes that remain sealed until **12:00 AM on January 1, 2027**, in the recipient's local time zone.

Once midnight arrives, each wish unlocks into an immersive, full-screen animated experience designed to make the New Year reveal memorable.

Built around a pure-black visual aesthetic, the experience combines interactive particle systems, WebGL graphics, canvas animations, personalized messages, and secure, time-locked sharing.

## Features

### 1. Time-Locked New Year Countdown

- Bold obsidian countdown with animated glass-tile clock elements.
- Automatically calculates the recipient's local midnight.
- Supports IANA time zones, including:
  - `Asia/Kolkata`
  - `America/New_York`
  - `Pacific/Auckland`
- Uses Cloudflare's `cf.timezone` for time-zone detection.
- Wishes remain sealed until the recipient's New Year unlock time.

### 2. Personalized Wish Creation

- Quick wish creation through an interactive pop-up.
- Recipient name and optional sender name.
- Personalized messages of up to 300 characters.
- Full Unicode support, including Hindi and other languages.
- Curated one-tap wishes with shuffle functionality.
- Live animated preview before sharing.

### 3. Interactive Animation Experiences

Five creative animation experiences bring New Year wishes to life.

#### Spider-Man in Dots

- 84,000-dot 2D particle reveal.
- Director-controlled camera experience.
- Touch pinch-to-zoom and double-tap zoom.
- Interactive particle-based visual storytelling.

#### Doom in Dots

- WebGL-powered 3D dot sculpture.
- Locally hosted animation assets.
- Large JavaScript assets split into 12.55 MiB chunks to accommodate Cloudflare Workers deployment limits.

#### Wish Bouquet

- A handwritten letter that folds and transforms into a bouquet.
- Animated, personalized letter-reveal experience.
- Locally maintained animation assets.

#### Fireworks

- Canvas 2D fireworks and hanabi-style shell effects.
- Live code display.
- Dynamic particle-based fireworks experience.

#### Dahlia Bouquet

- WebGL-powered parametric petal bouquet.
- Interactive 3D orbit controls.
- Pinch-to-zoom and double-tap reset.
- Procedurally generated floral visuals.

### 4. Private Sharing & Return Wishes

- Generate private, shareable wish links.
- Copy links or share directly through WhatsApp.
- Save created wish links locally using `localStorage`.
- Access saved links through the **My Wishes** section.
- Send personalized one-tap **Wish Back** replies.

### 5. Mobile & Accessibility

- Responsive layouts for desktop and mobile.
- Mobile safe-area support.
- Touch-friendly interactions.
- Pinch-to-zoom, drag, and pan gestures.
- Double-tap zoom and reset interactions.
- Respects `prefers-reduced-motion` accessibility settings.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Animation | Motion, Canvas 2D, WebGL |
| Backend | Cloudflare Workers |
| Database | Cloudflare D1 (SQLite) |
| Bot Protection | Cloudflare Turnstile |
| Deployment | Cloudflare Workers |
| Storage | Browser localStorage |

## Security & Privacy

Privacy and security are core parts of the application.

- No user accounts, tracking cookies, or advertisements.
- Every wish uses an 8-character cryptographically random slug.
- Wish pages include `noindex`, `nofollow`, and `noarchive` directives.
- Sensitive wish responses use `Cache-Control: no-store`.
- `Referrer-Policy: no-referrer` protects shared wish URLs.
- Strict plain-text rendering with no `dangerouslySetInnerHTML`.
- Link blocking to prevent unwanted embedded links.
- Request body limited to 4 KB.
- Prepared statements throughout D1 database operations.
- Server-side Cloudflare Turnstile verification during wish creation.
- Constant-time token authentication using `timingSafeEqual` for admin moderation endpoints.
- Zero-D1-write rate limiting.

### Secrets Management

Never commit secrets or credentials to GitHub.

Configure sensitive values through Cloudflare Wrangler:

```bash
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put ADMIN_TOKEN
```

## Local Development

### Prerequisites

- Node.js and npm
- A Cloudflare account
- Wrangler CLI

### Installation

Clone the repository and enter the project directory:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd NewYearWish
```

Install dependencies:

```bash
npm install
```

Initialize the local D1 database:

```bash
npm run db:init:local
```

Start the Cloudflare Worker:

```bash
npm run dev:worker
```

Worker runs at:

```text
http://127.0.0.1:8787
```

In another terminal, start the Vite frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the local Worker.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run dev:worker` | Start the local Cloudflare Worker. |
| `npm run build` | Type-check and build the production application. |
| `npm run verify` | Verify timezone unlock instants, validation rules, and the local API. |
| `npm run db:init:local` | Initialize the local D1 database. |
| `npm run db:export` | Export a remote D1 database backup. |
| `npm run db:export:local` | Export a local D1 database backup. |

## Deployment

The application is deployed using **Cloudflare Workers and Cloudflare D1**.

For complete deployment instructions and the launch checklist, refer to:

- [`DEPLOY.md`](DEPLOY.md) — Deployment instructions.
- [`TODO-LAUNCH.md`](TODO-LAUNCH.md) — Pre-launch checklist.

### Quick Deployment Reference

Authenticate with Cloudflare:

```bash
npx wrangler login
```

Create the D1 database:

```bash
npx wrangler d1 create nywish-db
```

Initialize the remote database:

```bash
npx wrangler d1 execute nywish-db --remote --file=./schema.sql
```

Configure production secrets:

```bash
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put ADMIN_TOKEN
```

Build and deploy:

```bash
npm run build
npx wrangler deploy
```

**Important — Production Launch**

Before the New Year launch, ensure the testing override is disabled in `wrangler.toml`:

```toml
UNLOCK_FOR_TESTING = "false"
```

Redeploy after making this change.

## Credits & Licensing

This project incorporates the following animation implementations and assets:

- **Dahlia Bouquet & Fireworks in Code** — MIT License.
  - `public/animations/dahlia/LICENSE.txt`
  - `public/animations/fireworks/LICENSE.txt`

- **DOOM, in dots** — Code licensed under MIT.
  - 3D model: "Victor von Doom" by Little Cammie, licensed under CC BY 4.0.
  - `public/animations/doom-in-dots/LICENSE.txt`

- **React, Vite, TypeScript & Motion** — Their respective MIT / Apache-2.0 licenses.

Please refer to the individual license files for complete licensing terms and attribution details.

---

<p align="center">
  <strong>Built to make the arrival of 2027 unforgettable.</strong>
  <br />
  <a href="https://ny.priyanshugupta.com">Experience the New Year Wish Site ↗</a>
</p>
