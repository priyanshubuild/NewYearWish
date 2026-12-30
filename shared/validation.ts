export const MAX_NAME_LENGTH = 30;
export const MAX_MESSAGE_LENGTH = 300;

export const ALLOWED_THEMES = [
  'spiderman-in-dots',
  'doom-in-dots',
  'wish-bouquet',
  'fireworks',
  'dahlia',
  'love-heart',
  'crystal-rose',
  'butterfly-blossoms',
  'daisy-bouquet',
  'kokina-bouquet',
  'lantern-tulips',
  'lavender-bouquet',
  'lily-bouquet',
  'luminous-peonies',
  'silk-poppies',
  'sunflower-bouquet',
  'watercolor-blooms',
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
    revealDelayMs: 7600,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/spiderman-in-dots/index.html?embed=1&v=9',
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
  {
    id: 'love-heart',
    label: '3D Love Heart',
    accent: '#FF5D9E',
    gradient: 'linear-gradient(90deg, #FF4D94 0%, #FFE0EE 50%, #FF85B3 100%)',
    textColor: '#FFF2F8',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=love-heart&embed=1',
  },
  {
    id: 'crystal-rose',
    label: 'Crystal Rose',
    accent: '#FF80B5',
    gradient: 'linear-gradient(90deg, #FF80B5 0%, #FFE8F4 52%, #A8B8FF 100%)',
    textColor: '#FFF5FA',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=crystal-rose&embed=1',
  },
  {
    id: 'butterfly-blossoms',
    label: 'Butterfly Blossoms',
    accent: '#FFC699',
    gradient: 'linear-gradient(90deg, #FFC699 0%, #FFF4E6 52%, #FF9EAA 100%)',
    textColor: '#FFF7F0',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=butterfly-blossoms&embed=1',
  },
  {
    id: 'daisy-bouquet',
    label: 'Daisy Bouquet',
    accent: '#FFE58F',
    gradient: 'linear-gradient(90deg, #FFE58F 0%, #FFFDF5 52%, #A6E8B0 100%)',
    textColor: '#FFFDF2',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=daisy-bouquet&embed=1',
  },
  {
    id: 'kokina-bouquet',
    label: 'Kokina Berries',
    accent: '#FF5C77',
    gradient: 'linear-gradient(90deg, #FF4D6D 0%, #F5F7FA 50%, #7EE0A5 100%)',
    textColor: '#FFF4F6',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'rise',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=kokina-bouquet&embed=1',
  },
  {
    id: 'lantern-tulips',
    label: 'Lantern Tulips',
    accent: '#FF9B54',
    gradient: 'linear-gradient(90deg, #FF8C42 0%, #FFD166 50%, #FF5C8A 100%)',
    textColor: '#FFF6EB',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=lantern-tulips&embed=1',
  },
  {
    id: 'lavender-bouquet',
    label: 'Lavender Mist',
    accent: '#B48CFF',
    gradient: 'linear-gradient(90deg, #B48CFF 0%, #ECE2FF 52%, #7DD3FC 100%)',
    textColor: '#F6F2FF',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=lavender-bouquet&embed=1',
  },
  {
    id: 'lily-bouquet',
    label: 'Lily Bouquet',
    accent: '#FF9BB5',
    gradient: 'linear-gradient(90deg, #FF9BB5 0%, #FFF5F8 52%, #D8B4FE 100%)',
    textColor: '#FFF5F8',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=lily-bouquet&embed=1',
  },
  {
    id: 'luminous-peonies',
    label: 'Luminous Peonies',
    accent: '#FF5D9E',
    gradient: 'linear-gradient(90deg, #FF5D9E 0%, #FFD1E3 50%, #B48CFF 100%)',
    textColor: '#FFF2F8',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'glow',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=luminous-peonies&embed=1',
  },
  {
    id: 'silk-poppies',
    label: 'Silk Poppies',
    accent: '#FF7B54',
    gradient: 'linear-gradient(90deg, #FF6B4A 0%, #FFD6A5 52%, #FFF1E6 100%)',
    textColor: '#FFF6EF',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'rise',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=silk-poppies&embed=1',
  },
  {
    id: 'sunflower-bouquet',
    label: 'Sunflower Glow',
    accent: '#FFD166',
    gradient: 'linear-gradient(90deg, #FFD166 0%, #FFF4B8 52%, #7FE08D 100%)',
    textColor: '#FFFBEB',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'bloom',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=sunflower-bouquet&embed=1',
  },
  {
    id: 'watercolor-blooms',
    label: 'Watercolor Blooms',
    accent: '#FF9B85',
    gradient: 'linear-gradient(90deg, #FF9B85 0%, #FFE1A8 50%, #7AD3C8 100%)',
    textColor: '#FFF7F2',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 900,
    defaultReveal: 'drift',
    kind: 'embed',
    embedSrc: '/animations/python-art/index.html?art=watercolor-blooms&embed=1',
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
