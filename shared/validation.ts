export const MAX_NAME_LENGTH = 30;
export const MAX_MESSAGE_LENGTH = 300;

export const ALLOWED_THEMES = [
  'letter-bouquet',
  'fireworks',
  'dahlia',
  'kokina',
  'lantern-tulips',
  'butterfly',
  'peonies',
  'sunflower',
  'lavender',
  'watercolor',
  'daisy',
  'poppies',
  'crystal-rose',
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
  /** Primary bright accent color matching the animation on #000. */
  accent: string;
  /** CSS linear-gradient used on swatch and matched message title. */
  gradient: string;
  /** Body text color tuned for high readability over pure black + animation. */
  textColor: string;
  /** Font family matched to the animation's mood. */
  fontFamily: string;
  fontStyle: 'normal' | 'italic';
  /** Best open screen area based on the animation's composition. */
  placement: 'top' | 'bottom';
  /** Seconds after animation starts when the sender's message appears. */
  revealDelayMs: number;
  /** Default reveal motion matching the animation's tempo. */
  defaultReveal: RevealStyle['id'];
  /** Kind of renderer used. */
  kind: 'embed' | 'mosaic' | 'letter-bouquet';
  /** Source HTML path for extracted MIT web animations. */
  embedSrc?: string;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'letter-bouquet',
    label: 'Letter Bouquet',
    accent: '#F5B79C',
    gradient: 'linear-gradient(90deg, #F6E2C4 0%, #EE7A6A 48%, #B81D4A 100%)',
    textColor: '#FFF5EB',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'top',
    revealDelayMs: 400,
    defaultReveal: 'bloom',
    kind: 'letter-bouquet',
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
    embedSrc: '/animations/fireworks.html?embed=1',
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
    embedSrc: '/animations/dahlia.html?embed=1',
  },
  {
    id: 'kokina',
    label: 'Winter Kokina',
    accent: '#FF3022',
    gradient: 'linear-gradient(90deg, #FF3022 0%, #FFA640 55%, #70A476 100%)',
    textColor: '#FFF0ED',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'normal',
    placement: 'top',
    revealDelayMs: 1600,
    defaultReveal: 'drift',
    kind: 'mosaic',
  },
  {
    id: 'lantern-tulips',
    label: 'Lantern Tulips',
    accent: '#FF9654',
    gradient: 'linear-gradient(90deg, #FF9654 0%, #FFD6A5 55%, #CED67A 100%)',
    textColor: '#FFF5EB',
    fontFamily: "'Instrument Serif', Georgia, serif",
    fontStyle: 'italic',
    placement: 'top',
    revealDelayMs: 1800,
    defaultReveal: 'glow',
    kind: 'mosaic',
  },
  {
    id: 'butterfly',
    label: 'Butterfly Blossoms',
    accent: '#FFC47C',
    gradient: 'linear-gradient(90deg, #FFC47C 0%, #FFD6A8 50%, #CED6EC 100%)',
    textColor: '#FFF8F0',
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 2000,
    defaultReveal: 'drift',
    kind: 'mosaic',
  },
  {
    id: 'peonies',
    label: 'Luminous Peonies',
    accent: '#FA6C96',
    gradient: 'linear-gradient(90deg, #FA6C96 0%, #FF9E80 55%, #FFD4E2 100%)',
    textColor: '#FFF2F6',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'top',
    revealDelayMs: 1800,
    defaultReveal: 'bloom',
    kind: 'mosaic',
  },
  {
    id: 'sunflower',
    label: 'Sunflowers',
    accent: '#FFB816',
    gradient: 'linear-gradient(90deg, #FFB816 0%, #FFD24A 60%, #FFECCD 100%)',
    textColor: '#FFF9E8',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'top',
    revealDelayMs: 1600,
    defaultReveal: 'rise',
    kind: 'mosaic',
  },
  {
    id: 'lavender',
    label: 'Lavender Glow',
    accent: '#C492FF',
    gradient: 'linear-gradient(90deg, #9682FF 0%, #C492FF 55%, #E0E4FF 100%)',
    textColor: '#F5F2FF',
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontStyle: 'italic',
    placement: 'bottom',
    revealDelayMs: 1800,
    defaultReveal: 'drift',
    kind: 'mosaic',
  },
  {
    id: 'watercolor',
    label: 'Watercolor Blooms',
    accent: '#FF8428',
    gradient: 'linear-gradient(90deg, #FF8428 0%, #FF99B0 55%, #F0B668 100%)',
    textColor: '#FFF5ED',
    fontFamily: "'Instrument Serif', Georgia, serif",
    fontStyle: 'normal',
    placement: 'top',
    revealDelayMs: 1900,
    defaultReveal: 'bloom',
    kind: 'mosaic',
  },
  {
    id: 'daisy',
    label: 'Golden Daisies',
    accent: '#FFC418',
    gradient: 'linear-gradient(90deg, #FAF7F0 0%, #FFC418 55%, #F4840C 100%)',
    textColor: '#FFFDF5',
    fontFamily: "'Space Grotesk', sans-serif",
    fontStyle: 'normal',
    placement: 'bottom',
    revealDelayMs: 1600,
    defaultReveal: 'rise',
    kind: 'mosaic',
  },
  {
    id: 'poppies',
    label: 'Silk Poppies',
    accent: '#FFAF7A',
    gradient: 'linear-gradient(90deg, #E05A47 0%, #FFAF7A 55%, #FFF0E2 100%)',
    textColor: '#FFF4EC',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    placement: 'top',
    revealDelayMs: 1900,
    defaultReveal: 'drift',
    kind: 'mosaic',
  },
  {
    id: 'crystal-rose',
    label: 'Crystal Rose',
    accent: '#FF7896',
    gradient: 'linear-gradient(90deg, #CEDAF6 0%, #FFCEE0 50%, #FF7896 100%)',
    textColor: '#FFF4F7',
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontStyle: 'normal',
    placement: 'bottom',
    revealDelayMs: 2100,
    defaultReveal: 'glow',
    kind: 'mosaic',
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
