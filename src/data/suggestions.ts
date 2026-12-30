// Clean, natural New Year 2027 wishes — no curly-brace placeholders, no awkward mixes.
export const SUGGESTIONS: readonly string[] = [
  'Happy New Year 2027! May this year bring you calm mornings, big wins, and unforgettable nights.',
  'Wishing you good health, loud laughter, and the courage to chase everything you postponed in 2026.',
  'Thank you for being part of my 2026. Here is to an even brighter chapter together in 2027.',
  'May every late-night worry turn into a story you laugh about before summer arrives.',
  'New year, fresh energy. Wishing you peace of mind, strong coffee, and zero unnecessary stress.',
  'Cheers to 2027! May your hard work finally pay off in ways that surprise even you.',
  'Hope this year brings new cities, good music, kind people, and dreams that actually come true.',
  'Sending you warmth and luck for 2027. Stay curious, stay kind, and keep shining.',
  'May 2027 reward every quiet effort you made when nobody was watching.',
  'Here is to fewer canceled plans, better sleep, and moments worth remembering forever.',
  'You deserve a gentle, joyful, wildly successful 2027. Happy New Year!',
  'May your days be light, your friendships stay true, and your goals fall right into place.',
  'Leaving all the heavy stuff in 2026. Wishing you pure momentum and happiness ahead.',
  'No matter how busy the new year gets, I am always rooting for you. Happy 2027!',
  'May the year ahead surprise you with peace, love, and the best plot twists yet.',
  'To better health, bolder leaps, and a thousand reasons to smile in 2027.',
];

export function shuffleIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
