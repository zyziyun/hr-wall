import { expect, test } from '@playwright/test';

test('landing page has SEO basics and no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page).toHaveTitle(/HR Wall/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /heart rate/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.png$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://hr-wall.vercel.app/');
  expect(await page.locator('script[type="application/ld+json"]').count()).toBe(2);
  await expect(page.locator('#strap-list li')).toHaveCount(5);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const path of ['/robots.txt', '/sitemap.xml', '/og.png', '/favicon.svg', '/wall-demo.png', '/summary-sample.png', '/privacy/']) {
    const r = await page.request.get(path);
    expect(r.status(), path).toBe(200);
  }
  expect(errors).toEqual([]);
});

test('no em dashes in user-facing pages', async ({ page }) => {
  for (const path of ['/', '/app/', '/privacy/']) {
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
