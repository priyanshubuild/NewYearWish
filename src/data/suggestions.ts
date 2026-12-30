// 12 original suggestions from messages.md (verbatim) + 12 new in the same style.
export const SUGGESTIONS: readonly string[] = [
  // From messages.md
  '{name}, 2027 mein bhi tera hi dimaag khaunga. No refunds.',
  '{name}, new year, same delulu, bigger dreams.',
  "2026: it's done, bro. 2027: {name} ka era.",
  'Pehchaan. Money follows my brother {name} in 2027.',
  '{name}, may your aura only go up this year.',
  '{name}, you survived 2026 with me. That deserves an award.',
  '{name}, 2027 mein kam overthinking, zyada khana.',
  '{name}, may your crush reply faster than your WiFi.',
  '{name}, new year resolution: tujhe seen pe nahi chhodna. Koshish rahegi.',
  "{name}, you're the green flag I'm carrying into 2027.",
  '{name}, may your code run first try and your attendance stay safe.',
  '{name}, thank you for staying. I hope 2027 is kind to you.',

  // 12 new suggestions in the same style
  '{name}, 2027 mein plans cancel kam aur trips actual mein zyada hon.',
  '{name}, may your sleep schedule finally forgive you this year.',
  'Another year of us saying "kal se pakka" — happy 2027, {name}.',
  '{name}, 2027 mein tera luck bhi tere confidence jitna strong ho.',
  '{name}, wishing you loud laughs, quiet nights, and zero fake energy.',
  '{name}, iss saal bas healthy raho, paisa kamao aur mujhe party do.',
  'Plot twist: 2027 is the year everything works out for {name}.',
  '{name}, may every late-night worry turn into a funny story this year.',
  '{name}, chai garam rahe, playlist fire rahe, aur tu khush rahe.',
  '{name}, sending you peace, good health, and way better plot twists in 2027.',
  '{name}, 2026 jo sikha gaya, ab 2027 mein use double karke wapas lena hai.',
  '{name}, no matter how busy the year gets, my door stays open for you.',
];

export function formatSuggestion(template: string, name: string): string {
  const trimmed = name.trim();
  return template.replace(/\{name\}/g, trimmed || '{name}');
}

export function shuffleIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
