# NewYearWish

Private New Year 2027 wish site for `ny.priyanshugupta.com`, built in black & white with React, TypeScript, Vite, Cloudflare Workers, D1, and Turnstile.

## Stack
- Frontend: React, TypeScript, Vite, Motion, `canvas-confetti`
- Backend: Cloudflare Workers + D1 (`WITHOUT ROWID` schema) + Turnstile

## Local Development
```bash
npm install
npm run db:init:local
npm run dev:worker   # http://127.0.0.1:8787
npm run dev          # http://localhost:5173 (proxies /api to :8787)
```

Never commit real secrets. Store production secrets with:
```bash
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put ADMIN_TOKEN
```
