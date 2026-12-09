import { expect, test, type Page } from '@playwright/test';

const card = (page: Page) => page.locator('#xcard');

async function scrollToFooter(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
}

test('landing: hidden on load, shown after time and a scroll to the end, link correct', async ({ page }) => {
  await page.goto('/');
  await expect(card(page)).toHaveCount(0);
  await scrollToFooter(page);
  await page.waitForTimeout(1500);
  await expect(card(page)).toHaveCount(0); // scrolled, but not long enough yet
  await expect(card(page)).toBeVisible({ timeout: 6000 });
  await expect(card(page)).toHaveClass(/xcard-float/);
  const follow = card(page).getByRole('link', { name: 'Follow @Wendy_YunZi' });
  await expect(follow).toHaveAttribute('href', 'https://x.com/Wendy_YunZi');
  await expect(follow).toHaveAttribute('target', '_blank');
  await expect(follow).toHaveAttribute('rel', /noopener/);
  await expect(card(page)).toContainText('Software engineer, for now');
});

test('landing: dismiss with the close button stays dismissed after reload', async ({ page }) => {
  await page.goto('/');
  await scrollToFooter(page);
  await expect(card(page)).toBeVisible({ timeout: 8000 });
  await card(page).getByRole('button', { name: 'Close' }).click();
  await expect(card(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
  await page.reload();
  await scrollToFooter(page);
  await page.waitForTimeout(5500);
  await expect(card(page)).toHaveCount(0);
});

test('landing: Esc closes the card and Follow counts as dismissed', async ({ page, context }) => {
  await page.goto('/');
  await scrollToFooter(page);
  await expect(card(page)).toBeVisible({ timeout: 8000 });
  await page.keyboard.press('Escape');
  await expect(card(page)).toHaveCount(0);

  await page.evaluate(() => localStorage.removeItem('xcard:dismissed'));
  await page.reload();
  await scrollToFooter(page);
  await expect(card(page)).toBeVisible({ timeout: 8000 });
  await context.route('https://x.com/**', (r) => r.fulfill({ body: 'ok' }));
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    card(page).getByRole('link', { name: 'Follow @Wendy_YunZi' }).click(),
  ]);
  await popup.close();
  await expect(card(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
});

test('phone: the card sits inline before the footer instead of floating', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/zh/guides/');
  await scrollToFooter(page);
  await expect(card(page)).toBeVisible({ timeout: 8000 });
  await expect(card(page)).toHaveClass(/xcard-inline/);
  await expect(card(page)).toContainText('关注 @Wendy_YunZi');
  const next = await card(page).evaluate((el) => el.nextElementSibling?.tagName);
  expect(next).toBe('FOOTER');
});

test('wall: never on the live wall, only at the end in the summary', async ({ page }) => {
  await page.goto('/app/?demo&speed=30');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(5500);
  await expect(card(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'End' }).click();
  const dlg = page.getByRole('dialog', { name: 'Session summary' });
  await expect(dlg.locator('#xcard')).toBeVisible();
  await expect(dlg.locator('#xcard')).toHaveClass(/xcard-inline/);
  // Esc inside the card closes the card, not the summary
  await dlg.locator('#xcard').getByRole('button', { name: 'Close' }).focus();
  await page.keyboard.press('Escape');
  await expect(dlg.locator('#xcard')).toHaveCount(0);
  await expect(dlg).toBeVisible();
  // back on the wall, still nothing
  await dlg.getByRole('button', { name: 'Back to wall' }).click();
  await expect(card(page)).toHaveCount(0);
});
