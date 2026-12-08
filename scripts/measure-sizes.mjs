// Measures computed text sizes and tap targets on the wall in demo mode. Needs vite preview on :4175.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
const key = execFileSync('node', ['scripts/keygen.mjs', '1'], { }).toString().match(/HRW-[A-Z0-9-]+/)[0];
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h, pro] of [[1920,1080,false],[1920,1080,true],[1280,800,false],[1440,900,false],[375,812,false],[768,1024,false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  if (pro) await ctx.addInitScript((k) => localStorage.setItem('hrw.license.v1', JSON.stringify(k)), key);
  const p = await ctx.newPage();
  await p.goto((process.env.BASE ?? 'http://localhost:4175') + '/app/?demo&speed=20');
  await p.getByRole('button', { name: 'Start' }).click();
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const fs = (sel) => { const e = document.querySelector(sel); return e && getComputedStyle(e).display !== 'none' ? Math.round(parseFloat(getComputedStyle(e).fontSize)) : null; };
    const all = [...document.querySelectorAll('body *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
    const min = Math.min(...all.filter((e) => !e.closest('.sr, [aria-hidden="true"]')).map((e) => parseFloat(getComputedStyle(e).fontSize)));
    const tile = document.querySelector('.tile').getBoundingClientRect();
    const btns = [...document.querySelectorAll('button, a')].filter((e) => e.getClientRects().length && !e.classList.contains('tile-edit') && !e.classList.contains('skip')).map((e) => Math.round(e.getBoundingClientRect().height));
    const small = [...document.querySelectorAll('button, a')].filter((e) => e.getClientRects().length && !e.classList.contains('tile-edit') && !e.classList.contains('skip') && e.getBoundingClientRect().height < 48).map((e) => (e.id || e.className || e.textContent.trim()).slice(0, 20));
    return { small, tile: `${Math.round(tile.width)}x${Math.round(tile.height)}`, bpm: fs('.tile .num'), name: fs('.tile .name'), zone: fs('.tile .zone-label'), pct: fs('.tile .pctnum'), effort: fs('.tile .effort'), zmins: fs('.tile .zm'), kcal: fs('.tile .kcal'), status: fs('.tile .status'), btn: fs('#btn-start'), clock: fs('#clock'), minText: min, minTap: Math.min(...btns), shape: document.getElementById('grid').dataset.shape };
  });
  console.log(w, h, pro ? 'pro6' : 'free4', JSON.stringify(r));
  await ctx.close();
}
await b.close();
