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
  kind: 'embed' | 'postmessage-embed';
  embedSrc: string;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'spiderman-in-dots',
    label: 'Spider-Man in Dots',
    accent: '#FF5C6C',
    gradient: 'linear-gradient(95deg, #FF6B7A 0%, #FFFFFF 48%, #7EC2FF 100%)',
    textColor: '#F8FAFC',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'bottom',
    revealDelayMs: 6800,
    kind: 'embed',
    embedSrc: '/animations/spiderman-in-dots/?embed=1&v=9',
  },
  {
    id: 'doom-in-dots',
    label: 'Doom in Dots',
    accent: '#6EF2A5',
    gradient: 'linear-gradient(95deg, #86F7B4 0%, #FFFFFF 52%, #B8FFE0 100%)',
    textColor: '#F0FDF4',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'bottom',
    revealDelayMs: 4200,
    kind: 'embed',
    embedSrc: '/animations/doom-in-dots/?embed=1&v=5',
  },
  {
    id: 'wish-bouquet',
    label: 'Wish Bouquet',
    accent: '#F5B79C',
    gradient: 'linear-gradient(95deg, #F6E2C4 0%, #FFFFFF 50%, #F58DA0 100%)',
    textColor: '#FFF5EB',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'top',
    revealDelayMs: 400,
    kind: 'postmessage-embed',
    embedSrc: '/animations/wish-bouquet/?v=34',
  },
  {
    id: 'fireworks',
    label: 'Fireworks',
    accent: '#FFD166',
    gradient: 'linear-gradient(95deg, #FFE082 0%, #FFFFFF 50%, #FF94B8 100%)',
    textColor: '#FFFBEB',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'top',
    revealDelayMs: 3200,
    kind: 'embed',
    embedSrc: '/animations/fireworks/?embed=1',
  },
  {
    id: 'dahlia',
    label: 'Dahlia Bouquet',
    accent: '#FF70B8',
    gradient: 'linear-gradient(95deg, #FF8CC6 0%, #FFFFFF 50%, #FFD480 100%)',
    textColor: '#FFF7FB',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 2600,
    kind: 'embed',
    embedSrc: '/animations/dahlia/?embed=1',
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
  openNow?: boolean;
}

export function validateWishInput(input: {
  name: unknown;
  sender?: unknown;
  message: unknown;
  theme: unknown;
  openNow?: unknown;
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

  return {
    ok: true,
    name,
    sender,
    message,
    theme: input.theme,
    openNow: input.openNow === true,
  };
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
