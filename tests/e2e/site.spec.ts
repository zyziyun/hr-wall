import { expect, test } from '@playwright/test';

const GUIDES = ['tv-setup', 'heart-rate-zones-for-hiit', 'pair-bluetooth-heart-rate-strap', 'pulses-myzone-alternative', 'how-the-numbers-work'];

test('landing page has SEO basics and no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page).toHaveTitle(/HR Wall/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /heart rate/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.png$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://hrwall.vercel.app/');
  expect(await page.locator('script[type="application/ld+json"]').count()).toBe(2);
  await expect(page.locator('.straps li')).toHaveCount(5);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const path of ['/robots.txt', '/sitemap.xml', '/og.png', '/favicon.svg', '/wall-demo.png', '/summary-sample.png', '/privacy/']) {
    const r = await page.request.get(path);
    expect(r.status(), path).toBe(200);
  }
  expect(errors).toEqual([]);
});

test('no em dashes in user-facing pages, in any language', async ({ page }) => {
  const pages = ['/', '/privacy/', '/guides/', '/changelog/', ...GUIDES.map((g) => `/guides/${g}/`)];
  for (const path of ['/app/', ...['', '/zh', '/fr', '/es'].flatMap((pre) => pages.map((p) => pre + p))]) {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    expect(text, path).not.toContain('—');
  }
});

test('app fits a phone screen without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/app/?demo');
  await expect(page.locator('.tile')).toHaveCount(4);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('every guide has a title, canonical, Article data and links to the others', async ({ page }) => {
  for (const g of GUIDES) {
    await page.goto(`/guides/${g}/`);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://hrwall.vercel.app/guides/${g}/`);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(ld['@type']).toBe('Article');
    await expect(page.locator('.next li')).toHaveCount(GUIDES.length - 1);
  }
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  for (const g of GUIDES) expect(sitemap).toContain(`/guides/${g}/`);
  expect(sitemap).toContain('/changelog/');
});

test('health.json answers for uptime checks', async ({ page }) => {
  const r = await page.request.get('/health.json');
  expect(r.status()).toBe(200);
  expect((await r.json()).status).toBe('ok');
});

for (const [w, minBody] of [[375, 17], [1440, 18], [1920, 18]] as const) {
  test(`landing text and tap targets are big enough at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto('/');
    const r = await page.evaluate(() => {
      const ps = [...document.querySelectorAll('main p, main li')].filter((e) => e.getClientRects().length);
      const body = Math.min(...ps.map((e) => parseFloat(getComputedStyle(e).fontSize)));
      const targets = [...document.querySelectorAll('header a, .btn, summary, footer a, .guide-cards a')]
        .filter((e) => e.getClientRects().length)
        .map((e) => ({ t: (e.textContent || '').trim().slice(0, 24), h: e.getBoundingClientRect().height }))
        .filter((x) => x.h < 48);
      return { body, targets, main: document.querySelector('main')!.getBoundingClientRect().width };
    });
    expect(r.body).toBeGreaterThanOrEqual(minBody - 0.5);
    expect(r.targets).toEqual([]);
    if (w >= 1440) expect(r.main).toBeGreaterThan(1300);
  });
}
