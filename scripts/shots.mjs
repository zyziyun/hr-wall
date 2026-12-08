// Renders marketing images from demo mode. Every image is demo data and says so.
// Usage: npx vite build && (npx vite preview --port 4175 &) && node scripts/shots.mjs
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const BASE = process.env.BASE ?? 'http://localhost:4175';
const OUT = process.env.OUT ?? 'public';
mkdirSync(OUT, { recursive: true });
mkdirSync('marketing-shots', { recursive: true });

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function key() {
  const body = 'SAMPLEKEY0'.replace(/[^0-9A-Z]/g, '0').split('').map((c) => (ALPHABET.includes(c) ? c : '0')).join('');
  let h = 7;
  for (const ch of body) h = (h * 31 + ALPHABET.indexOf(ch) + 11) % 1021;
  const k = body + ALPHABET[h % 32] + ALPHABET[Math.floor(h / 32) % 32];
  return `HRW-${k.slice(0, 4)}-${k.slice(4, 8)}-${k.slice(8, 12)}`;
}

const browser = await chromium.launch({ channel: 'chrome' });

async function wall({ w, h, pro, file, seconds = 9, speed = 40 }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  if (pro) {
    await page.addInitScript(([k, logo]) => {
      localStorage.setItem('hrw.license.v1', JSON.stringify(k));
      localStorage.setItem('hrw.brand.v1', JSON.stringify({ gymName: 'Sample Studio', accent: '#14b8a6', logo }));
    }, [key(), 'data:image/svg+xml;base64,' + readFileSync('scripts/assets/logo-sample.svg').toString('base64')]);
  }
  await page.goto(`${BASE}/app/?demo&speed=${speed}&seed=7`);
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(seconds * 1000);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: file });
  return { ctx, page };
}

// Hero: free tier, 4 athletes
{
  const { ctx } = await wall({ w: 1280, h: 800, pro: false, file: `${OUT}/wall-demo@2x.png` });
  await ctx.close();
  execFileSync('magick', [`${OUT}/wall-demo@2x.png`, '-resize', '1280x800', `${OUT}/wall-demo.png`]);
  execFileSync('cwebp', ['-q', '80', '-quiet', `${OUT}/wall-demo@2x.png`, '-resize', '1280', '800', '-o', `${OUT}/wall-demo.webp`]);
}

// Pro wall, 6 athletes, for marketing
{
  const { ctx, page } = await wall({ w: 1920, h: 1080, pro: true, file: 'marketing-shots/wall-pro-6-athletes-DEMO.png', seconds: 10 });
  await page.getByRole('button', { name: 'End' }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download image' }).click()]);
  await dl.saveAs('marketing-shots/summary-pro-DEMO.png');
  await page.screenshot({ path: 'marketing-shots/summary-dialog-DEMO.png' });
  await ctx.close();
}

// Pro summary sample for the pricing section: 4 athletes
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(([k, logo]) => {
    localStorage.setItem('hrw.license.v1', JSON.stringify(k));
    localStorage.setItem('hrw.brand.v1', JSON.stringify({ gymName: 'Sample Studio', accent: '#14b8a6', logo }));
  }, [key(), 'data:image/svg+xml;base64,' + readFileSync('scripts/assets/logo-sample.svg').toString('base64')]);
  await page.goto(`${BASE}/app/?speed=60&seed=3`);
  await page.getByRole('button', { name: 'Try the demo' }).click();
  // remove 2 of the 6 Pro demo athletes so the sample stays compact
  for (let i = 0; i < 2; i++) {
    await page.locator('.tile').last().click();
    await page.getByRole('button', { name: 'Remove from wall' }).click();
  }
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(25000);
  await page.getByRole('button', { name: 'End' }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download image' }).click()]);
  await dl.saveAs('marketing-shots/summary-sample-full.png');
  execFileSync('magick', ['marketing-shots/summary-sample-full.png', '-resize', '540x', `${OUT}/summary-sample.png`]);
  await ctx.close();
}

// OG image 1200x630
{
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 } });
  const page = await ctx.newPage();
  const shot = readFileSync(`${OUT}/wall-demo.png`).toString('base64');
  await page.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:#111113;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#edeef0;display:flex;align-items:center;overflow:hidden">
  <div style="padding:0 0 0 64px;width:520px;flex:none">
    <div style="display:flex;align-items:center;gap:12px;font-weight:850;font-size:30px"><span style="width:16px;height:16px;border-radius:50%;background:#e54d2e;display:inline-block"></span>HR Wall</div>
    <div style="font-size:52px;font-weight:850;line-height:1.05;letter-spacing:-0.02em;margin:22px 0 18px">Everyone's heart rate on the gym TV.</div>
    <div style="font-size:24px;color:#b0b4ba;line-height:1.4">Bluetooth chest straps, a Chrome tab and your TV. Free for up to 4 athletes.</div>
  </div>
  <img src="data:image/png;base64,${shot}" style="width:760px;border-radius:14px;margin-left:24px;border:1px solid #363a3f;box-shadow:0 20px 60px rgba(0,0,0,.6)"/>
  </body></html>`);
  await page.screenshot({ path: `${OUT}/og.png` });
  await ctx.close();
}

// Apple touch icon from the favicon
{
  const ctx = await browser.newContext({ viewport: { width: 180, height: 180 } });
  const page = await ctx.newPage();
  await page.setContent(`<body style="margin:0">${readFileSync(`${OUT}/favicon.svg`, 'utf8').replace('<svg ', '<svg width="180" height="180" ')}</body>`);
  await page.screenshot({ path: `${OUT}/apple-touch-icon.png` });
  await ctx.close();
}

await browser.close();
execFileSync('rm', ['-f', `${OUT}/wall-demo@2x.png`]);
console.log('shots done');
