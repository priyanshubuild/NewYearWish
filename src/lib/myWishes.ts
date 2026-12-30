import type { ThemeId } from '../../shared/validation';

const STORAGE_KEY = 'nywish_my_wishes_v1';
const MAX_SAVED = 50;

export interface SavedWishEntry {
  slug: string;
  name: string;
  theme: ThemeId;
  createdAt: number;
}

export function loadMyWishes(): SavedWishEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedWishEntry =>
          item &&
          typeof item.slug === 'string' &&
          typeof item.name === 'string' &&
          typeof item.theme === 'string' &&
          typeof item.createdAt === 'number'
      )
      .slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

export function saveMyWish(entry: SavedWishEntry): SavedWishEntry[] {
  const current = loadMyWishes().filter((item) => item.slug !== entry.slug);
  const next = [entry, ...current].slice(0, MAX_SAVED);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private-mode errors gracefully.
  }
  return next;
}

export function removeMyWish(slug: string): SavedWishEntry[] {
  const next = loadMyWishes().filter((item) => item.slug !== slug);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors gracefully.
  }
  return next;
}
