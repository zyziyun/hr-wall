import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { makeKey } from '../../src/core/license';

test('demo class runs end to end and is labeled as demo everywhere', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/app/?demo&speed=30');

  await expect(page.getByRole('status').filter({ hasText: 'DEMO MODE' })).toBeVisible();
  const tiles = page.locator('.tile');
  await expect(tiles).toHaveCount(4);
  await expect(tiles.first().locator('.num')).toHaveText(/^\d{2,3}$/);

  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  // 30x speed: about 4 simulated minutes
  await page.waitForTimeout(8000);
  await expect(page.locator('#clock')).toHaveText(/^[3-5]:\d\d$/);
  // zones fill in and calories count up
  await expect(tiles.first().locator('.kcal')).not.toHaveText('0 kcal');
  // a simulated dropout happened for Jordan at 95 s and recovered
  await expect(tiles.nth(1).locator('.status')).toHaveText('Simulated');

  // pause stops the clock
  await page.getByRole('button', { name: 'Pause' }).click();
  const paused = await page.locator('#clock').textContent();
  await page.waitForTimeout(1500);
  await expect(page.locator('#clock')).toHaveText(paused!);
  await page.getByRole('button', { name: 'Resume' }).click();

  await page.getByRole('button', { name: 'End' }).click();
  const dlg = page.getByRole('dialog', { name: 'Session summary' });
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('.sum-card')).toHaveCount(4);
  await expect(dlg).toContainText('DEMO, simulated data');
  await expect(dlg).toContainText('never saved to history');

  const [csvDl] = await Promise.all([page.waitForEvent('download'), dlg.getByRole('button', { name: 'Download CSV' }).click()]);
  expect(csvDl.suggestedFilename()).toMatch(/^hr-wall_DEMO_.*\.csv$/);
  const csv = readFileSync((await csvDl.path())!, 'utf8');
  const lines = csv.trim().split('\r\n');
  expect(lines).toHaveLength(5);
  for (const l of lines.slice(1)) expect(l).toContain('DEMO (simulated athletes');
  // the source column is quoted because it contains a comma; the athlete name follows it
  expect(lines.slice(1).map((l) => l.match(/measurements\)",([^,]+),/)?.[1])).toEqual(['Maya', 'Jordan', 'Priya', 'Sam']);

  const [pngDl] = await Promise.all([page.waitForEvent('download'), dlg.getByRole('button', { name: 'Download image' }).click()]);
  expect(pngDl.suggestedFilename()).toMatch(/^hr-wall_DEMO_.*\.png$/);
  const png = readFileSync((await pngDl.path())!);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  // the image carries the yellow DEMO band at the top, so a demo image can never pass as a real class
  const band = await page.evaluate(async (b64) => {
    const el = new Image();
    el.src = `data:image/png;base64,${b64}`; // decoded as an image, which the CSP allows, not fetched
    await el.decode();
    const img = await createImageBitmap(el);
    const c = new OffscreenCanvas(img.width, img.height);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return [...ctx.getImageData(Math.floor(img.width * 0.9), 40, 1, 1).data.slice(0, 3)];
  }, png.toString('base64'));
  expect(band).toEqual([0xff, 0xc5, 0x3d]); // Radix amber 9, the same yellow as the DEMO banner on the wall

  await dlg.getByRole('button', { name: 'New session' }).click();
  await expect(page.locator('#clock')).toHaveText('0:00');
  expect(errors).toEqual([]);
});

test('free tier stops at 4 athletes, a valid key unlocks more', async ({ page }) => {
  await page.goto('/app/?demo');
  await expect(page.locator('.tile')).toHaveCount(4);
  await page.getByRole('button', { name: 'Add athlete' }).click();
  const pro = page.getByRole('dialog', { name: 'HR Wall Pro' });
  await expect(pro).toBeVisible();
  await expect(pro).toContainText('up to 4 athletes');
  await expect(pro).toContainText('Pro opens soon');

  await pro.getByLabel('License key').fill('HRW-1234-5678-9ABC');
  await pro.getByRole('button', { name: 'Activate' }).click();
  await expect(pro).toContainText('does not look right');

  await pro.getByLabel('License key').fill(makeKey());
  await pro.getByRole('button', { name: 'Activate' }).click();
  await expect(pro).toContainText('Pro is active');
  await expect(pro).toBeHidden();

  await page.getByRole('button', { name: 'Add athlete' }).click();
  await expect(page.locator('.tile')).toHaveCount(5);

  // branding shows up on the wall
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('menuitem', { name: 'Gym branding' }).click();
  const brand = page.getByRole('dialog', { name: /Gym branding/ });
  await brand.getByLabel('Gym or coach name').fill('North Loop Strength');
  await brand.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('#brand-name')).toHaveText('North Loop Strength');
});

test('an athlete removed mid-class stays in the summary, marked as left early', async ({ page }) => {
  await page.goto('/app/?demo&speed=30');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(3000);
  page.once('dialog', (d) => d.accept());
  await page.locator('.tile').nth(3).click();
  await page.getByRole('button', { name: 'Remove from wall' }).click();
  await expect(page.locator('.tile')).toHaveCount(3);
  await page.getByRole('button', { name: 'End' }).click();
  const dlg = page.getByRole('dialog', { name: 'Session summary' });
  await expect(dlg.locator('.sum-card')).toHaveCount(4);
  await expect(dlg.locator('.sum-card').filter({ hasText: 'Sam' })).toContainText('left early');
  const [png] = await Promise.all([page.waitForEvent('download'), dlg.getByRole('button', { name: 'Download image' }).click()]);
  expect(png.suggestedFilename()).toMatch(/DEMO.*png$/);
});

test('leaving demo clears simulated athletes and the banner', async ({ page }) => {
  await page.goto('/app/?demo');
  await expect(page.locator('.tile')).toHaveCount(4);
  await page.getByRole('button', { name: 'Leave demo' }).click();
  await expect(page.locator('.tile')).toHaveCount(0);
  await expect(page.locator('#demo-banner')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Put the class on the TV.' })).toBeVisible();
});

test('athlete profile edits change the zone math', async ({ page }) => {
  await page.goto('/app/?demo');
  const tile = page.locator('.tile').first();
  await tile.click();
  const dlg = page.getByRole('dialog', { name: 'Athlete' });
  await expect(dlg).toContainText('Simulated athlete');
  await dlg.getByLabel('Name').fill('Maya R');
  await dlg.getByLabel('Max HR').fill('120');
  await dlg.getByRole('button', { name: 'Save' }).click();
  await expect(tile.locator('.name')).toHaveText('Maya R');
  // with a max of 120, a resting demo HR near 70 lands at 50%+ (zone 1 or higher)
  await expect(tile).toHaveAttribute('data-zone', /^[1-5]$/);
});

test('interval timer counts work and rest', async ({ page }) => {
  await page.goto('/app/?demo&speed=20');
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('menuitem', { name: 'Interval timer' }).click();
  const dlg = page.getByRole('dialog', { name: 'Interval timer' });
  await dlg.getByLabel(/Show work and rest/).check();
  await dlg.getByLabel('Warm up, sec').fill('10');
  await dlg.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('#clock-sub')).toContainText(/Work · round \d+ of 10/, { timeout: 10000 });
});

test('rank view orders lanes by effort and shows a rank on each avatar', async ({ page }) => {
  await page.goto('/app/?demo&speed=30');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(3000);
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('menuitem', { name: 'Rank lanes by effort' }).click();
  const ranks = await page.locator('.tile').evaluateAll((tiles) => tiles
    .map((t) => ({ order: Number((t as HTMLElement).style.order), rank: t.querySelector('.avatar')!.getAttribute('data-rank'), effort: Number(t.querySelector('.effort')!.textContent) }))
    .sort((a, b) => a.order - b.order));
  expect(ranks.map((r) => r.rank)).toEqual(['1', '2', '3', '4']);
  for (let i = 1; i < ranks.length; i++) expect(ranks[i - 1].effort).toBeGreaterThanOrEqual(ranks[i].effort - 0.1);
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('menuitem', { name: 'Order lanes as paired' }).click();
  await expect(page.locator('.avatar[data-rank]')).toHaveCount(0);
});

test('the summary is readable on a phone: cards, zone minutes and big buttons', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/app/?demo&speed=30');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(2000);
  // lanes show minutes and calories on a phone too
  await expect(page.locator('.tile').first().locator('.zmins')).toBeVisible();
  await expect(page.locator('.tile').first().locator('.kcal')).toBeVisible();
  await page.getByRole('button', { name: 'End' }).click();
  const dlg = page.getByRole('dialog', { name: 'Session summary' });
  await expect(dlg.locator('.sum-card').first().locator('.sum-zones')).toBeVisible();
  for (const b of await dlg.getByRole('button').all()) {
    if (!(await b.isVisible())) continue;
    const box = (await b.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(48);
  }
});
