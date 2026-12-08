import { expect, test } from '@playwright/test';

const LOCALES = ['en', 'zh', 'fr', 'es'];

test('every localized page has its language, hreflang for all four plus x-default, and a switcher', async ({ page }) => {
  for (const [pre, lang, h1] of [['', 'en', /heart rate/i], ['/zh', 'zh-Hans', /心率/], ['/fr', 'fr', /cardiaque/i], ['/es', 'es', /cardiaca/i]] as const) {
    await page.goto(`${pre}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveText(h1);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(5);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://hrwall.vercel.app/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://hrwall.vercel.app${pre}/`);
    await expect(page.locator('.langs a')).toHaveCount(4);
    await expect(page.locator('.langs a[aria-current]')).toHaveAttribute('data-lang', pre ? pre.slice(1) : 'en');
  }
  await page.goto('/zh/guides/tv-setup/');
  await expect(page.locator('.langs a[data-lang="fr"]')).toHaveAttribute('href', '/fr/guides/tv-setup/');
  await expect(page.locator('.btn.primary').first()).toHaveAttribute('href', '/app/?lang=zh');
});

test('a ?lang hint on any page opens that locale', async ({ page }) => {
  await page.goto('/guides/?lang=fr');
  await expect(page).toHaveURL(/\/fr\/guides\/$/);
  await page.goto('/zh/privacy/?lang=en');
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the sitemap lists every page in every locale with alternates', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect((xml.match(/<url>/g) ?? []).length).toBe(9 * LOCALES.length);
  expect(xml).toContain('<loc>https://hrwall.vercel.app/zh/guides/tv-setup/</loc>');
  expect(xml).toContain('hreflang="x-default" href="https://hrwall.vercel.app/guides/tv-setup/"');
});

test.describe('with a Chinese browser', () => {
  test.use({ locale: 'zh-CN' });

  test('the English root follows the browser, a saved choice wins after that', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/zh\/$/);
    await page.locator('.langs a[data-lang="en"]').click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/guides/');
    await expect(page).toHaveURL(/\/guides\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('the wall speaks Chinese, and the menu switch is remembered', async ({ page }) => {
    await page.goto('/app/?demo&speed=30');
    await expect(page.locator('#btn-start')).toHaveText('开始');
    await expect(page.locator('#demo-banner')).toContainText('演示');
    await page.locator('#btn-menu').click();
    await page.locator('#menu-langs button[data-lang="es"]').click();
    await expect(page.locator('#btn-start')).toHaveText(/Iniciar|Empezar|Comenzar/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.reload();
    await expect(page.locator('#btn-start')).toHaveText(/Iniciar|Empezar|Comenzar/);
    expect(await page.evaluate(() => localStorage.getItem('hrw.lang'))).toBe('es');
  });
});

test('a /zh/ link from a Chinese channel stays Chinese for an English browser', async ({ page }) => {
  await page.goto('/zh/');
  await expect(page).toHaveURL(/\/zh\/$/);
  await page.goto('/app/?lang=fr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('#empty h1')).not.toHaveText('Put the class on the TV.');
  // A hint does not overwrite the saved choice; only the switcher does.
  expect(await page.evaluate(() => localStorage.getItem('hrw.lang'))).toBeNull();
});

test('the empty wall shows the language buttons without opening the menu, and remembers the pick', async ({ page }) => {
  await page.goto('/app/');
  const fr = page.locator('#empty-langs button[data-lang="fr"]');
  await expect(fr).toBeVisible();
  await fr.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(fr).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('hrw.lang'))).toBe('fr');
  const box = await fr.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(48);
});
