import {
  isValidSlug,
  nameToSlugPrefix,
  validateWishInput,
} from '../shared/validation';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ENVIRONMENT?: string;
  UNLOCK_FOR_TESTING?: string;
  UNLOCK_AT_ISO?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  ADMIN_TOKEN?: string;
}

interface WishRow {
  slug: string;
  name: string;
  sender: string;
  message: string;
  theme: string;
  open_now: number;
  created_at: number;
  reports: number;
  hidden: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const DEFAULT_TIMEZONE = 'Asia/Kolkata';
const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const rateBuckets = new Map<string, RateBucket>();

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://challenges.cloudflare.com; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
};

function withSecurityHeaders(response: Response, noCache = false): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  if (noCache) {
    headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    headers.set('Pragma', 'no-cache');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function json(data: unknown, status = 200, noCache = true): Response {
  return withSecurityHeaders(
    new Response(JSON.stringify(data), {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    }),
    noCache
  );
}

/** Zero-D1-write per-isolate rate limiter. Layer with free Cloudflare WAF rules in production. */
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateBuckets.size > 4000) {
    for (const [k, v] of rateBuckets) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }

  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= maxRequests) {
    return false;
  }

  bucket.count += 1;
  return true;
}

function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local'
  );
}

function resolveTimezone(request: Request): string {
  const cfTz = (request as Request & { cf?: { timezone?: unknown } }).cf?.timezone;
  if (typeof cfTz === 'string' && cfTz.length > 0 && cfTz.length < 64) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: cfTz });
      return cfTz;
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_TIMEZONE;
}

function getOffsetMinutes(utcMs: number, timeZone: string): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = formatter.formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
  return Math.round((asUtc - utcMs) / 60_000);
}

/** Exact UTC timestamp for 00:00:00 on 1 January 2027 in the viewer's IANA timezone. */
function getNewYear2027UnlockUtcMs(timeZone: string): number {
  const nominalUtc = Date.UTC(2027, 0, 1, 0, 0, 0, 0);
  const firstOffset = getOffsetMinutes(nominalUtc, timeZone);
  const candidate = nominalUtc - firstOffset * 60_000;
  const secondOffset = getOffsetMinutes(candidate, timeZone);
  return nominalUtc - secondOffset * 60_000;
}

function random8(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += SLUG_ALPHABET[bytes[i] % SLUG_ALPHABET.length];
  }
  return out;
}

function isLocalDevelopment(request: Request, env: Env): boolean {
  const host = new URL(request.url).hostname;
  return (
    env.ENVIRONMENT === 'development' &&
    (host === 'localhost' || host === '127.0.0.1' || host === '[::1]')
  );
}

async function verifyTurnstile(
  request: Request,
  env: Env,
  token: string
): Promise<{ ok: boolean; error?: string; status?: number }> {
  const secret = env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    if (isLocalDevelopment(request, env)) {
      return { ok: true };
    }
    return {
      ok: false,
      status: 503,
      error: 'Human verification is not configured on the server yet.',
    };
  }

  if (!token || token.length > 2048) {
    return { ok: false, status: 400, error: 'Please complete the human verification check.' };
  }

  try {
    const formData = new FormData();
    formData.append('secret', secret);
    formData.append('response', token);
    const ip = getClientIp(request);
    if (ip && ip !== 'local') {
      formData.append('remoteip', ip);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      return { ok: false, status: 502, error: 'Verification service unavailable. Please retry.' };
    }

    const outcome = (await res.json()) as { success?: boolean };
    if (!outcome.success) {
      return { ok: false, status: 403, error: 'Verification failed. Please try again.' };
    }

    return { ok: true };
  } catch {
    return { ok: false, status: 502, error: 'Could not verify request. Please try again.' };
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function isAdminAuthorized(request: Request, env: Env): boolean {
  const token = env.ADMIN_TOKEN;
  if (!token) return false;
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  return timingSafeEqual(auth.slice(7).trim(), token);
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const { pathname } = url;
  const method = request.method.toUpperCase();
  const ip = getClientIp(request);

  // Public runtime config (never exposes secrets)
  if (pathname === '/api/config' && method === 'GET') {
    const devMode = isLocalDevelopment(request, env) && !env.TURNSTILE_SITE_KEY;
    return json({
      turnstileSiteKey: env.TURNSTILE_SITE_KEY || '',
      localDevMode: devMode,
    });
  }

  // Create a wish
  if (pathname === '/api/wishes' && method === 'POST') {
    if (!checkRateLimit(`create:${ip}`, 10, 10 * 60_000)) {
      return json({ error: 'Too many wishes right now. Please wait a few minutes.' }, 429);
    }

    const contentType = request.headers.get('Content-Type') || '';
    if (!contentType.includes('application/json')) {
      return json({ error: 'Expected JSON request body.' }, 415);
    }

    let body: {
      name?: unknown;
      sender?: unknown;
      message?: unknown;
      theme?: unknown;
      openNow?: unknown;
      turnstileToken?: unknown;
    };
    try {
      const raw = await request.text();
      if (raw.length > 4096) {
        return json({ error: 'Request is too large.' }, 413);
      }
      body = JSON.parse(raw);
    } catch {
      return json({ error: 'Invalid JSON body.' }, 400);
    }

    const validation = validateWishInput({
      name: body.name,
      sender: body.sender,
      message: body.message,
      theme: body.theme,
      openNow: body.openNow,
    });

    if (!validation.ok || !validation.name || !validation.message || !validation.theme) {
      return json({ error: validation.error || 'Invalid wish input.' }, 400);
    }

    const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken : '';
    const turnstile = await verifyTurnstile(request, env, turnstileToken);
    if (!turnstile.ok) {
      return json({ error: turnstile.error }, turnstile.status || 403);
    }

    const prefix = nameToSlugPrefix(validation.name);
    const createdAt = Date.now();
    const sender = validation.sender || '';
    const openNowFlag = validation.openNow ? 1 : 0;

    for (let attempt = 0; attempt < 3; attempt++) {
      const slug = `${prefix}-${random8()}`;
      try {
        await env.DB.prepare(
          'INSERT INTO wishes (slug, name, sender, message, theme, open_now, created_at, reports, hidden) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, 0)'
        )
          .bind(
            slug,
            validation.name,
            sender,
            validation.message,
            validation.theme,
            openNowFlag,
            createdAt
          )
          .run();

        return json(
          {
            slug,
            url: `/w/${slug}`,
            theme: validation.theme,
            openNow: openNowFlag === 1,
            createdAt,
          },
          201
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('UNIQUE') || msg.includes('PRIMARY KEY')) {
          continue;
        }
        return json({ error: 'Could not save your wish right now. Please try again.' }, 500);
      }
    }

    return json({ error: 'Could not generate a unique link. Please try again.' }, 500);
  }

  // Report a wish
  const reportMatch = pathname.match(/^\/api\/wishes\/([^/]+)\/report$/);
  if (reportMatch && method === 'POST') {
    const slug = reportMatch[1].toLowerCase();
    if (!isValidSlug(slug)) {
      return json({ error: 'Wish not found.' }, 404);
    }
    if (!checkRateLimit(`report:${ip}:${slug}`, 3, 10 * 60_000)) {
      return json({ error: 'Report already received. Thank you.' }, 429);
    }

    try {
      const result = await env.DB.prepare(
        'UPDATE wishes SET reports = reports + 1 WHERE slug = ?1 AND hidden = 0'
      )
        .bind(slug)
        .run();

      if (!result.meta || result.meta.changes === 0) {
        return json({ error: 'Wish not found.' }, 404);
      }

      return json({ ok: true });
    } catch {
      return json({ error: 'Could not submit report right now.' }, 500);
    }
  }

  // View a wish (timezone-gated; NEVER leaks content while locked; NEVER cached)
  const viewMatch = pathname.match(/^\/api\/wishes\/([^/]+)$/);
  if (viewMatch && method === 'GET') {
    if (!checkRateLimit(`view:${ip}`, 60, 60_000)) {
      return json({ error: 'Too many requests. Please slow down.' }, 429);
    }

    const slug = viewMatch[1].toLowerCase();
    if (!isValidSlug(slug)) {
      return json({ error: 'Wish not found.' }, 404);
    }

    const timezone = resolveTimezone(request);
    const overrideUnlockMs = env.UNLOCK_AT_ISO ? Date.parse(env.UNLOCK_AT_ISO) : NaN;
    const unlockAtMs = Number.isFinite(overrideUnlockMs)
      ? overrideUnlockMs
      : getNewYear2027UnlockUtcMs(timezone);
    const nowMs = Date.now();
    const unlockedForTesting = env.UNLOCK_FOR_TESTING === 'true';

    const row = await env.DB.prepare(
      'SELECT slug, name, sender, message, theme, open_now FROM wishes WHERE slug = ?1 AND hidden = 0'
    )
      .bind(slug)
      .first<Pick<WishRow, 'slug' | 'name' | 'sender' | 'message' | 'theme' | 'open_now'>>();

    if (!row) {
      return json({ error: 'Wish not found.' }, 404);
    }

    const canOpenNow = row.open_now === 1 || unlockedForTesting || nowMs >= unlockAtMs;
    if (!canOpenNow) {
      // Strictly never leak name, sender, message, or theme while locked.
      const secondsRemaining = Math.max(0, Math.ceil((unlockAtMs - nowMs) / 1000));
      return json({
        locked: true,
        secondsRemaining,
        timezone,
      });
    }

    return json({
      locked: false,
      slug: row.slug,
      name: row.name,
      sender: row.sender || '',
      message: row.message,
      theme: row.theme,
      timezone,
    });
  }

  // Admin: list reported wishes
  if (pathname === '/api/admin/reported' && method === 'GET') {
    if (!env.ADMIN_TOKEN) {
      return json({ error: 'Admin endpoint is not configured.' }, 503);
    }
    if (!isAdminAuthorized(request, env)) {
      return json({ error: 'Unauthorized.' }, 403);
    }

    const { results } = await env.DB.prepare(
      'SELECT slug, name, sender, message, theme, created_at, reports, hidden FROM wishes WHERE reports > 0 ORDER BY reports DESC, created_at DESC LIMIT 100'
    ).all<WishRow>();

    return json({ wishes: results });
  }

  // Admin: delete a wish
  const adminDeleteMatch = pathname.match(/^\/api\/admin\/wishes\/([^/]+)$/);
  if (adminDeleteMatch && method === 'DELETE') {
    if (!env.ADMIN_TOKEN) {
      return json({ error: 'Admin endpoint is not configured.' }, 503);
    }
    if (!isAdminAuthorized(request, env)) {
      return json({ error: 'Unauthorized.' }, 403);
    }

    const slug = adminDeleteMatch[1].toLowerCase();
    if (!isValidSlug(slug)) {
      return json({ error: 'Invalid wish slug.' }, 400);
    }

    const result = await env.DB.prepare('DELETE FROM wishes WHERE slug = ?1')
      .bind(slug)
      .run();

    if (!result.meta || result.meta.changes === 0) {
      return json({ error: 'Wish not found.' }, 404);
    }

    return json({ deleted: true, slug });
  }

  return json({ error: 'Not found.' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url);
    }

    // Serve SPA assets with strict security headers & noindex (and no-store for /w/* pages).
    const assetResponse = await env.ASSETS.fetch(request);
    const isWishPage = url.pathname.startsWith('/w/');
    return withSecurityHeaders(assetResponse, isWishPage);
  },
};
