// Screenshots of the wall and the summary in demo mode at several widths.
// Usage: node scripts/ui-shots.mjs <outDir> [prefix] [--pro]   (needs vite preview on :4175)
// --pro turns on a test license so the demo shows 6 athletes.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const pro = args.includes('--pro');
const [out, prefix = 'after'] = args.filter((a) => !a.startsWith('--'));
const BASE = process.env.BASE ?? 'http://localhost:4175';
const sizes = [[375, 812], [768, 1024], [1280, 800], [1440, 900], [1920, 1080]];
const key = pro ? execFileSync('node', ['scripts/keygen.mjs', '1']).toString().match(/HRW-[A-Z0-9-]+/)[0] : '';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  if (key) await ctx.addInitScript((k) => localStorage.setItem('hrw.license.v1', JSON.stringify(k)), key);
  const page = await ctx.newPage();
  await page.goto(`${BASE}/app/?demo&speed=40&seed=7`);
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(6500);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${prefix}-wall-${w}.png`, fullPage: w < 760 });
  await page.getByRole('button', { name: 'End' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${prefix}-summary-${w}.png` });
  await ctx.close();
}
await browser.close();
console.log('ok');
