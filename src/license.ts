/**
 * Honor-system license keys. The check runs in the browser, so anyone who reads the
 * source can make a key. That is a deliberate trade-off for launch: it keeps the product
 * offline and account free, and the people who pay are the people who would pay anyway.
 * release.md describes the real license flow planned for later.
 *
 * Format: HRW-XXXX-XXXX-XXXX using Crockford base32. The last 2 characters are a checksum
 * of the first 10, so typos get caught.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

function checksum(body: string): string {
  let h = 7;
  for (const ch of body) h = (h * 31 + ALPHABET.indexOf(ch) + 11) % 1021;
  return ALPHABET[h % 32] + ALPHABET[Math.floor(h / 32) % 32];
}

export function normalizeKey(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')
    .replace(/^HRW/, '');
}

export function isValidKey(raw: string): boolean {
  const k = normalizeKey(raw);
  if (k.length !== 12) return false;
  if ([...k].some((c) => !ALPHABET.includes(c))) return false;
  return checksum(k.slice(0, 10)) === k.slice(10);
}

export function formatKey(body12: string): string {
  return `HRW-${body12.slice(0, 4)}-${body12.slice(4, 8)}-${body12.slice(8, 12)}`;
}

export function makeKey(random: () => number = Math.random): string {
  let body = '';
  for (let i = 0; i < 10; i++) body += ALPHABET[Math.floor(random() * 32)];
  return formatKey(body + checksum(body));
}
