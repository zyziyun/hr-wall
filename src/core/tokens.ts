/**
 * Design tokens. Every color comes from Radix Colors, dark scales, v3:
 * https://www.radix-ui.com/colors
 *
 * One brand hue (tomato), one neutral (slate), semantic red, amber and green (grass).
 * Heart rate zones also need blue and orange so five zones stay tellable apart; both are
 * Radix scales too. Nothing outside this file picks a hex value: CSS gets these through
 * src/styles/tokens.css, which scripts/build-tokens.mjs writes from this object, and the
 * canvas share image and any future native shell import this file directly.
 */

/** The Radix steps HR Wall uses. Step numbers follow Radix: 1-2 backgrounds, 3-5 components, 6-8 borders, 9-10 solids, 11-12 text. */
export const radix = {
  slate: { 1: '#111113', 2: '#18191b', 3: '#212225', 4: '#272a2d', 5: '#2e3135', 6: '#363a3f', 7: '#43484e', 8: '#5a6169', 9: '#696e77', 11: '#b0b4ba', 12: '#edeef0' },
  tomato: { 8: '#ac4d39', 9: '#e54d2e', 10: '#ec6142', 11: '#ff977d' },
  red: { 8: '#b54548', 9: '#e5484d', 11: '#ff9592' },
  amber: { 9: '#ffc53d', 11: '#ffca16' },
  grass: { 8: '#3e7949', 9: '#46a758', 11: '#71d083' },
  blue: { 8: '#2870bd', 9: '#0090ff', 10: '#3b9eff', 11: '#70b8ff' },
  orange: { 8: '#a35829', 9: '#f76b15' },
} as const;

const { slate, tomato, red, amber, grass, blue, orange } = radix;

export const color = {
  bg: slate[1],
  panel: slate[2],
  panel2: slate[3],
  avatar: slate[5],
  line: slate[6],
  lineStrong: slate[7],
  text: slate[12],
  muted: slate[11],
  /** White, for text on solid step 8 and 9 fills. Radix pairs white text with these steps. */
  onSolid: '#ffffff',
  /** Dark text on bright fills such as amber 9 and the zone track. */
  onBright: slate[1],
  accent: tomato[9],
  primary: tomato[9],
  primaryHover: tomato[10],
  link: blue[11],
  focus: blue[10],
  warn: amber[9],
  warnText: amber[11],
  danger: red[11],
  dangerSolid: red[9],
  ok: grass[11],
} as const;

/** Zone 0 to 5. Solid step 9 for the track, the bar and the edge of each lane. */
export const zoneColors = [slate[7], slate[9], blue[9], grass[9], orange[9], red[9]] as const;
/** Step 8 of the same scales: tinted lanes and chips that carry white text at 4.5:1 or better. */
export const zoneShades = [slate[7], slate[8], blue[8], grass[8], orange[8], red[8]] as const;

export const radius = 16;
export const font = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';

/** WCAG 2 relative luminance and contrast ratio, used by the token tests. */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
