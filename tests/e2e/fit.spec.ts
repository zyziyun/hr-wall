import { expect, test } from '@playwright/test';
import { makeKey } from '../../src/core/license';

// Every lane must show all of its content at common projector, laptop and TV sizes, from 1 to 8 athletes.
const SIZES: [number, number][] = [[1024, 768], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];

async function problems(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const vis = (e: Element) => {
      const s = getComputedStyle(e);
      return s.display !== 'none' && s.visibility !== 'hidden' && !(e as HTMLElement).hidden && !e.closest('.sr, [hidden]') && e.getClientRects().length > 0;
    };
    document.querySelectorAll<HTMLElement>('.tile').forEach((tile, ti) => {
      const r = tile.getBoundingClientRect();
      // Names may wrap but must not break inside a word.
      const nm = tile.querySelector('.name') as HTMLElement;
      if (nm.getClientRects().length && nm.textContent && !nm.textContent.includes(' ') && nm.offsetHeight > parseFloat(getComputedStyle(nm).lineHeight || '0') * 1.6) out.push(`lane ${ti} name breaks a word`);
      for (const el of tile.querySelectorAll('.avatar, .name, .status, .num, .unit, .zone-label, .pctnum, .track, .effort, .effort-unit, .kcal, .zm')) {
        if (!vis(el)) continue;
        const b = el.getBoundingClientRect();
        if (b.width === 0) continue;
        if (b.top < r.top - 1 || b.bottom > r.bottom + 1 || b.left < r.left - 1 || b.right > r.right + 1) {
          out.push(`lane ${ti} ${el.className} clipped`);
        }
        // Text must stay inside its own block too, or it runs into the next one.
        const block = el.closest('.who, .bpm, .zonecol, .stats');
        if (block && el.className !== 'track') {
          const k = block.getBoundingClientRect();
          if (b.left < k.left - 2 || b.right > k.right + 2 || b.top < k.top - 2 || b.bottom > k.bottom + 2) out.push(`lane ${ti} ${el.className} spills`);
        }
      }
      const blocks = ['.who', '.bpm', '.zonecol', '.stats'].map((s) => tile.querySelector(s)!.getBoundingClientRect());
      for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i], c = blocks[j];
        const ix = Math.min(a.right, c.right) - Math.max(a.left, c.left);
        const iy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
        if (ix > 2 && iy > 2) out.push(`lane ${ti} blocks ${i} and ${j} overlap`);
      }
      // The big number keeps clear air before the zone label, so the two never read as one.
      if (tile.closest('[data-shape="wide"]')) {
        const num = tile.querySelector('.num')!.getBoundingClientRect();
        const zl = tile.querySelector('.zone-head')!.getBoundingClientRect();
        if (zl.left - num.right < 8) out.push(`lane ${ti} bpm touches zone label`);
      }
    });
    return out;
  });
}

// The wide-font runs stand in for Linux and Windows fonts, which are wider than the macOS system font.
const RUNS = [...SIZES.map(([w, h]) => [w, h, false] as const), [1280, 720, true] as const, [1920, 1080, true] as const, [1024, 768, true] as const];

for (const [w, h, wide] of RUNS) {
  test(`lanes fit at ${w}x${h}${wide ? ' with a wide font' : ''} for 1 to 8 athletes`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    if (wide) await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = 'body, body * { font-family: Verdana, "DejaVu Sans", sans-serif !important; }';
      document.head.append(s);
    }));
    await page.addInitScript((key) => localStorage.setItem('hrw.license.v1', JSON.stringify(key)), makeKey());
    await page.goto('/app/?demo&speed=20');
    await expect(page.locator('.tile')).toHaveCount(6);
    await page.locator('#btn-start').click();
    await page.waitForTimeout(1500);
    const found: string[] = [];
    // Remove down to 1, then add back up to 8, checking each count.
    const counts = async () => page.locator('.tile').count();
    while ((await counts()) < 8) await page.locator('#btn-add').click();
    // Long names, the case that broke mid-word on Linux fonts.
    for (const [i, name] of [[0, 'Christopher'], [1, 'Maximiliano Rodriguez'], [2, 'Alexandrina'], [3, 'Jo']] as const) {
      await page.locator('.tile').nth(i).locator('.tile-edit').click();
      await page.locator('#form-athlete input[name="name"]').fill(name);
      await page.locator('#form-athlete button[value="save"]').click();
    }
    for (let n = 8; n >= 1; n--) {
      await expect(page.locator('.tile')).toHaveCount(n);
      await page.waitForTimeout(150);
      for (const p of await problems(page)) found.push(`${n} lanes: ${p}`);
      if (n > 1) {
        page.once('dialog', (d) => d.accept());
        await page.locator('.tile').last().locator('.tile-edit').click();
        await page.locator('#athlete-remove').click();
      }
    }
    expect(found).toEqual([]);
  });
}
