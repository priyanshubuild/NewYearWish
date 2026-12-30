export const MAX_NAME_LENGTH = 30;
export const MAX_MESSAGE_LENGTH = 300;

export interface ThemeOption {
  id: ThemeId;
  label: string;
  note: string;
}

export const ALLOWED_THEMES = [
  'fireworks',
  'bloom',
  'lanterns',
  'rose',
  'letter-blooms',
] as const;

export type ThemeId = (typeof ALLOWED_THEMES)[number];

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'fireworks', label: 'Fireworks', note: 'Night sky burst' },
  { id: 'bloom', label: 'Bloom', note: 'Golden-angle spiral' },
  { id: 'lanterns', label: 'Lanterns', note: 'Drifting sky lights' },
  { id: 'rose', label: 'Rose', note: 'Letter bouquet (3D)' },
  { id: 'letter-blooms', label: 'Letter Blooms', note: 'Folding note petals' },
];

export function isValidTheme(value: unknown): value is ThemeId {
  return typeof value === 'string' && (ALLOWED_THEMES as readonly string[]).includes(value);
}

/** Count Unicode code points accurately for Hindi Devanagari & emoji. */
export function countChars(text: string): number {
  return Array.from(text).length;
}

/** Normalize user text while preserving Hindi characters and single/double newlines. */
export function sanitizeName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeMessage(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const PROTOCOL_LINK_RE = /(?:https?:\/\/|ftp:\/\/|mailto:|javascript:|data:|vbscript:|www\.)/i;
const SHORTENER_OR_SOCIAL_RE = /\b(?:t\.me|wa\.me|bit\.ly|tinyurl\.com|goo\.gl|youtu\.be|instagr\.am|x\.com|discord\.gg)\b/i;
const COMMON_TLD_DOMAIN_RE =
  /(?:^|[\s(])[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|in|net|org|io|co|ai|app|dev|me|xyz|info|biz|link|site|online|shop|store|tech|cloud|page|ly|gg|to|uk|us|de|fr|edu|gov)(?=$|[\s/:?#).,!])/i;

export function containsLink(text: string): boolean {
  return (
    PROTOCOL_LINK_RE.test(text) ||
    SHORTENER_OR_SOCIAL_RE.test(text) ||
    COMMON_TLD_DOMAIN_RE.test(text)
  );
}

export interface WishValidationResult {
  ok: boolean;
  error?: string;
  name?: string;
  message?: string;
  theme?: ThemeId;
}

export function validateWishInput(input: {
  name: unknown;
  message: unknown;
  theme: unknown;
}): WishValidationResult {
  if (typeof input.name !== 'string' || typeof input.message !== 'string') {
    return { ok: false, error: 'Please enter a name and a message.' };
  }

  const name = sanitizeName(input.name);
  const message = sanitizeMessage(input.message);

  if (!name) {
    return { ok: false, error: 'Please enter a recipient name.' };
  }
  if (countChars(name) > MAX_NAME_LENGTH) {
    return { ok: false, error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.` };
  }
  if (containsLink(name)) {
    return { ok: false, error: 'Links are not allowed in the name.' };
  }

  if (!message) {
    return { ok: false, error: 'Please write a message before creating your link.' };
  }
  if (countChars(message) > MAX_MESSAGE_LENGTH) {
    return { ok: false, error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
  }
  if (containsLink(message)) {
    return { ok: false, error: 'Links and web addresses are not allowed in wishes.' };
  }

  if (!isValidTheme(input.theme)) {
    return { ok: false, error: 'Please select a valid theme.' };
  }

  return { ok: true, name, message, theme: input.theme };
}

/** Build a URL-safe slug prefix from a recipient name (ASCII fallback for Hindi names). */
export function nameToSlugPrefix(name: string): string {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 18)
    .replace(/-+$/, '');

  return cleaned || 'wish';
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{0,17})-[a-z0-9]{8}$/.test(slug);
}
