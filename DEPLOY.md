# Deploying New Year 2027 Wish Site on `ny.priyanshugupta.com`

> **Testing note:** `UNLOCK_FOR_TESTING = "true"` is currently enabled in `wrangler.toml` so wishes open immediately while testing. Set it back to `"false"` before the real midnight launch (see `TODO-LAUNCH.md`).

Free tiers only: **Cloudflare Workers**, **D1**, and **Turnstile**. Never commit or paste secrets into chat.

## 1. Create a free Cloudflare account
Sign up at https://dash.cloudflare.com/sign-up.

## 2. Connect `priyanshugupta.com` DNS to Cloudflare
1. In Cloudflare Dashboard, click **Add a domain** → enter `priyanshugupta.com` → choose the **Free** plan.
2. Cloudflare gives you two nameservers. Update your domain registrar to use those two nameservers (if not already on Cloudflare).
3. Wait until `priyanshugupta.com` shows **Active** in Cloudflare.

## 3. Log in with Wrangler (from `nywish/`)
```bash
npx wrangler login
```

## 4. Create the D1 database and apply `schema.sql`
```bash
npx wrangler d1 create nywish-db
```
Copy the returned `database_id` into `wrangler.toml` under `[[d1_databases]]` (replace the all-zero placeholder). Then create the table remotely:
```bash
npx wrangler d1 execute nywish-db --remote --file=./schema.sql
```

## 5. Create a Turnstile widget
1. In Cloudflare Dashboard → **Turnstile** → **Add widget**.
2. Hostname: `ny.priyanshugupta.com`. Mode: **Managed**.
3. Copy the **public Site Key** into `wrangler.toml` under `[vars]`:
   ```toml
   ENVIRONMENT = "production"
   TURNSTILE_SITE_KEY = "YOUR_PUBLIC_SITE_KEY"
   ```
4. Store the **Secret Key** securely with Wrangler (never in code or chat):
   ```bash
   npx wrangler secret put TURNSTILE_SECRET_KEY
   ```

## 6. Set an admin delete token
Generate a long random password locally (for example, `openssl rand -hex 32`) and save it directly as a Worker secret:
```bash
npx wrangler secret put ADMIN_TOKEN
```

## 7. Build and deploy
```bash
npm run build
npx wrangler deploy
```
In Cloudflare Dashboard → **Workers & Pages** → `nywish-2027` → **Settings → Domains & Routes**, add custom domain `ny.priyanshugupta.com` (Cloudflare automatically creates the DNS record and TLS certificate).

## 8. Back up the database anytime
```bash
npm run db:export         # exports remote D1 to backups/ (gitignored)
npm run db:export:local   # exports local D1 to backups/
```

## 9. Optional free WAF rate-limit rule
In Cloudflare Dashboard → **Security → WAF → Rate limiting rules**, add a free rule on `POST /api/wishes` (e.g., 10 requests per minute per IP) in addition to the Worker's built-in zero-D1-write rate limiter.

## 10. Deleting a reported wish (admin)
```bash
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://ny.priyanshugupta.com/api/admin/reported
curl -X DELETE -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://ny.priyanshugupta.com/api/admin/wishes/SLUG
```
