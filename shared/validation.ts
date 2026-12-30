export const MAX_NAME_LENGTH = 30;
export const MAX_MESSAGE_LENGTH = 300;

export const ALLOWED_THEMES = [
  'spiderman-in-dots',
  'doom-in-dots',
  'wish-bouquet',
  'fireworks',
  'dahlia',
] as const;

export type ThemeId = (typeof ALLOWED_THEMES)[number];

export interface RevealStyle {
  id: 'rise' | 'glow' | 'bloom' | 'drift';
  label: string;
}

export const REVEAL_STYLES: RevealStyle[] = [
  { id: 'rise', label: 'Soft Rise' },
  { id: 'glow', label: 'Neon Glow' },
  { id: 'bloom', label: 'Fade Bloom' },
  { id: 'drift', label: 'Drift Up' },
];

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  accent: string;
  gradient: string;
  textColor: string;
  fontFamily: string;
  fontStyle: 'normal' | 'italic';
  placement: 'top' | 'bottom';
  revealDelayMs: number;
  defaultReveal: RevealStyle['id'];
  kind: 'embed' | 'postmessage-embed';
  embedSrc: string;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'spiderman-in-dots',
    label: 'Spider-Man in Dots',
    accent: '#FF4557',
    gradient: 'linear-gradient(90deg, #FF2E43 0%, #FFE6C7 48%, #4DA3FF 100%)',
    textColor: '#FFF3F5',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'bottom',
    revealDelayMs: 6800,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/spiderman-in-dots/index.html?embed=1&v=4',
  },
  {
    id: 'doom-in-dots',
    label: 'Doom in Dots',
    accent: '#A7FFC4',
    gradient: 'linear-gradient(90deg, #A7FFC4 0%, #56D38C 48%, #D8F5E5 100%)',
    textColor: '#E6F9EE',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'bottom',
    revealDelayMs: 4200,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/doom-in-dots/index.html?embed=1',
  },
  {
    id: 'wish-bouquet',
    label: 'Wish Bouquet',
    accent: '#F5B79C',
    gradient: 'linear-gradient(90deg, #F6E2C4 0%, #EE7A6A 48%, #B81D4A 100%)',
    textColor: '#FFF5EB',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'top',
    revealDelayMs: 400,
    defaultReveal: 'bloom',
    kind: 'postmessage-embed',
    embedSrc: '/animations/wish-bouquet/index.html?v=32',
  },
  {
    id: 'fireworks',
    label: 'Fireworks',
    accent: '#FFD166',
    gradient: 'linear-gradient(90deg, #FFD166 0%, #FF6B9D 55%, #7DD3FC 100%)',
    textColor: '#FFF5E0',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'top',
    revealDelayMs: 3600,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/fireworks/index.html?embed=1',
  },
  {
    id: 'dahlia',
    label: 'Dahlia Bouquet',
    accent: '#FF4F9A',
    gradient: 'linear-gradient(90deg, #FF4F9A 0%, #FFB347 50%, #B48CFF 100%)',
    textColor: '#FFF2F8',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 2800,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/dahlia/index.html?embed=1',
  },
];

export function getThemeMeta(id: string): ThemeMeta {
  return THEME_OPTIONS.find((t) => t.id === id) || THEME_OPTIONS[0];
}

export function isValidTheme(value: unknown): value is ThemeId {
  return typeof value === 'string' && (ALLOWED_THEMES as readonly string[]).includes(value);
}

/** Count Unicode code points accurately for multilingual text & emoji. */
export function countChars(text: string): number {
  return Array.from(text).length;
}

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
  sender?: string;
  message?: string;
  theme?: ThemeId;
}

export function validateWishInput(input: {
  name: unknown;
  sender?: unknown;
  message: unknown;
  theme: unknown;
}): WishValidationResult {
  if (typeof input.name !== 'string' || typeof input.message !== 'string') {
    return { ok: false, error: 'Please enter a name and a message.' };
  }

  const name = sanitizeName(input.name);
  const sender = typeof input.sender === 'string' ? sanitizeName(input.sender) : '';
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

  if (sender && countChars(sender) > MAX_NAME_LENGTH) {
    return { ok: false, error: `Sender name must be ${MAX_NAME_LENGTH} characters or fewer.` };
  }
  if (sender && containsLink(sender)) {
    return { ok: false, error: 'Links are not allowed in the sender name.' };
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

  return { ok: true, name, sender, message, theme: input.theme };
}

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
