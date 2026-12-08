// Usage: node scripts/keygen.mjs [count]
// Prints honor-system Pro keys to send to buyers after a PayPal payment.
import { webcrypto } from 'node:crypto';
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function checksum(body) {
  let h = 7;
  for (const ch of body) h = (h * 31 + ALPHABET.indexOf(ch) + 11) % 1021;
  return ALPHABET[h % 32] + ALPHABET[Math.floor(h / 32) % 32];
}
const n = Number(process.argv[2] ?? 1);
for (let i = 0; i < n; i++) {
  const bytes = webcrypto.getRandomValues(new Uint8Array(10));
  const body = [...bytes].map((b) => ALPHABET[b % 32]).join('');
  const k = body + checksum(body);
  console.log(`HRW-${k.slice(0, 4)}-${k.slice(4, 8)}-${k.slice(8, 12)}`);
}
