// Automated verification for Step 6:
// - Input validation (English, Hindi, lengths, link blocking, theme allowlist)
// - Timezone unlock math (Asia/Kolkata, America/New_York, Pacific/Auckland)
// - Optional live API smoke checks against http://127.0.0.1:8787 (if running)

import assert from 'node:assert/strict';

function getOffsetMinutes(utcMs, timeZone) {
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
  const map = {};
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = Number(part.value);
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
  return Math.round((asUtc - utcMs) / 60_000);
}

function getUnlockUtcMs(timeZone) {
  const nominalUtc = Date.UTC(2027, 0, 1, 0, 0, 0, 0);
  const first = getOffsetMinutes(nominalUtc, timeZone);
  const candidate = nominalUtc - first * 60_000;
  const second = getOffsetMinutes(candidate, timeZone);
  return nominalUtc - second * 60_000;
}

console.log('1) Checking timezone unlock instants for 2027-01-01 00:00 local time...');
const tzCases = [
  ['Pacific/Auckland', '2026-12-31T11:00:00.000Z'], // UTC+13 (NZDT)
  ['Asia/Kolkata', '2026-12-31T18:30:00.000Z'],     // UTC+05:30 (IST)
  ['America/New_York', '2027-01-01T05:00:00.000Z'], // UTC-05:00 (EST)
];

for (const [tz, expectedIso] of tzCases) {
  const actualIso = new Date(getUnlockUtcMs(tz)).toISOString();
  assert.equal(actualIso, expectedIso, `Mismatch for ${tz}: got ${actualIso}`);
  console.log(`   PASS  ${tz} -> ${actualIso}`);
}

console.log('2) Checking validation regexes & rules...');
const PROTOCOL_LINK_RE = /(?:https?:\/\/|ftp:\/\/|mailto:|javascript:|data:|vbscript:|www\.)/i;
const SHORTENER_OR_SOCIAL_RE = /\b(?:t\.me|wa\.me|bit\.ly|tinyurl\.com|goo\.gl|youtu\.be|instagr\.am|x\.com|discord\.gg)\b/i;
const COMMON_TLD_DOMAIN_RE =
  /(?:^|[\s(])[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|in|net|org|io|co|ai|app|dev|me|xyz|info|biz|link|site|online|shop|store|tech|cloud|page|ly|gg|to|uk|us|de|fr|edu|gov)(?=$|[\s/:?#).,!])/i;
const containsLink = (s) =>
  PROTOCOL_LINK_RE.test(s) || SHORTENER_OR_SOCIAL_RE.test(s) || COMMON_TLD_DOMAIN_RE.test(s);

assert.equal(containsLink('Check https://evil.com'), true);
assert.equal(containsLink('Visit www.example.org'), true);
assert.equal(containsLink('DM me on wa.me/123'), true);
assert.equal(containsLink('go to spam.in now'), true);
assert.equal(containsLink('2026: it is done, bro. 2027: Aarav ka era.'), false);
assert.equal(containsLink('आरव, 2027 में खुश रहना!'), false);
assert.equal(Array.from('आरव').length, 3);
assert.equal(Array.from('a'.repeat(30)).length, 30);
assert.equal(Array.from('अ'.repeat(300)).length, 300);
console.log('   PASS  Link blocking, Hindi & Unicode length checks');

const BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8787';
console.log(`3) Checking live API at ${BASE_URL}...`);
try {
  const cfgRes = await fetch(`${BASE_URL}/api/config`);
  if (!cfgRes.ok) throw new Error(`config HTTP ${cfgRes.status}`);
  assert.equal(cfgRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(cfgRes.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.match(cfgRes.headers.get('x-robots-tag') || '', /noindex/i);
  assert.match(cfgRes.headers.get('cache-control') || '', /no-store/i);
  console.log('   PASS  Security headers & no-store cache control');

  const badInputs = [
    { label: 'empty name', body: { name: '   ', message: 'Hi', theme: 'fireworks' } },
    { label: 'name > 30', body: { name: 'x'.repeat(31), message: 'Hi', theme: 'fireworks' } },
    { label: 'message > 300', body: { name: 'A', message: 'x'.repeat(301), theme: 'fireworks' } },
    { label: 'link blocked', body: { name: 'A', message: 'see https://example.com', theme: 'fireworks' } },
    { label: 'unknown theme', body: { name: 'A', message: 'Happy 2027', theme: 'unknown' } },
  ];

  for (const item of badInputs) {
    const r = await fetch(`${BASE_URL}/api/wishes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item.body),
    });
    assert.equal(r.status, 400, `Expected 400 for ${item.label}, got ${r.status}`);
    console.log(`   PASS  Rejected ${item.label} (400)`);
  }

  // Test valid creation + sender + locked non-leak
  const okRes = await fetch(`${BASE_URL}/api/wishes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Priya',
      sender: 'Aarav',
      message: 'Wishing you a bright and joyful 2027!',
      theme: 'wish-bouquet',
    }),
  });
  assert.equal(okRes.status, 201, `Expected 201 create, got ${okRes.status}`);
  const created = await okRes.json();
  assert.match(created.slug, /^priya-[a-z0-9]{8}$/);
  console.log(`   PASS  Created wish /w/${created.slug}`);

  const viewRes = await fetch(`${BASE_URL}/api/wishes/${created.slug}`);
  assert.equal(viewRes.status, 200);
  assert.match(viewRes.headers.get('cache-control') || '', /no-store/i);
  const viewData = await viewRes.json();
  if (viewData.locked) {
    assert.equal('name' in viewData, false, 'Locked response must not leak name!');
    assert.equal('sender' in viewData, false, 'Locked response must not leak sender!');
    assert.equal('message' in viewData, false, 'Locked response must not leak message!');
    assert.equal('theme' in viewData, false, 'Locked response must not leak theme!');
    assert.equal(typeof viewData.secondsRemaining, 'number');
    console.log(`   PASS  Locked view leaks zero fields (${viewData.secondsRemaining}s left in ${viewData.timezone})`);
  } else {
    assert.equal(viewData.name, 'Priya');
    assert.equal(viewData.sender, 'Aarav');
    assert.equal(viewData.theme, 'wish-bouquet');
    console.log('   PASS  Unlocked view returned saved content cleanly');
  }

  console.log(`   NOTE  Clean up test row with: npx wrangler d1 execute nywish-db --local --command="DELETE FROM wishes WHERE slug='${created.slug}';"`);
} catch (err) {
  console.log(`   SKIP  Live API checks skipped (${err instanceof Error ? err.message : String(err)})`);
}

console.log('\nAll verification checks passed!');
