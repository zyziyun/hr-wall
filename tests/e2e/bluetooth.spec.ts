import { expect, test } from '@playwright/test';
import { makeKey } from '../../src/core/license';
import { installFakeBluetooth, removeBluetooth } from './fake-bluetooth';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(installFakeBluetooth);
});

const send = (page: import(t('@playwright/test')).Page, i: number, bytes: number[]) =>
  page.evaluate(([i, b]) => (window as any).__fake.send(i, b), [i, bytes] as const);

test('pairs a strap, parses packets, survives a drop and reconnects', async ({ page }) => {
  await page.goto('/app/');
  await page.getByRole('button', { name: 'Add strap' }).first().click();

  const dlg = page.getByRole('dialog', { name: 'Athlete' });
  await expect(dlg).toContainText('New strap: Polar H10 1001');
  await dlg.getByLabel('Name').fill('Dana');
  await dlg.getByLabel('Age').fill('40');
  await dlg.getByRole('button', { name: 'Save' }).click();

  const tile = page.locator('.tile');
  await expect(tile).toHaveCount(1);
  await expect(tile.locator('.status')).toHaveText('Waiting for data');

  // 8 bit HR, contact detected: 0x06, 144 bpm. Max HR from age 40 is 180, so 80% = zone 4
  await send(page, 0, [0x06, 144]);
  await expect(tile.locator('.status')).toHaveText('Live');
  await expect(tile.locator('.num')).toHaveText('144');
  await expect(tile.locator('.pctnum')).toHaveText('80%');
  await expect(tile).toHaveAttribute('data-zone', '4');

  // 16 bit HR with energy and RR: 0x19
  await send(page, 0, [0x19, 0x7e, 0x00, 0x10, 0x00, 0x00, 0x04]);
  await expect(tile.locator('.num')).toHaveText('126');

  // contact lost
  await send(page, 0, [0x04, 126]);
  await expect(tile.locator('.tile-alert')).toHaveText(/Check strap contact/);

  // link drops and the first two reconnect attempts fail
  await page.evaluate(() => (window as any).__fake.drop(0, 2));
  await expect(tile.locator('.status')).toHaveText('Reconnecting');
  await expect(tile.locator('.num')).toHaveText('--');
  await expect(tile.locator('.tile-alert')).toHaveText(/Reconnecting on its own/);
  await expect(tile.locator('.status')).toHaveText('Waiting for data', { timeout: 15000 });
  await send(page, 0, [0x06, 150]);
  await expect(tile.locator('.status')).toHaveText('Live');
  await expect(tile.locator('.num')).toHaveText('150');
});

test('a reconnect that stalls mid-chain times out and tries again', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/app/');
  await page.getByRole('button', { name: 'Add strap' }).first().click();
  await page.getByRole('dialog', { name: 'Athlete' }).getByRole('button', { name: 'Save' }).click();
  const tile = page.locator('.tile');
  // the next service lookup hangs forever, like a strap that half answers
  await page.evaluate(() => { (window as any).__fake.devices[0].hangNext = 1; (window as any).__fake.drop(0); });
  await expect(tile.locator('.status')).toHaveText('Reconnecting');
  await expect(tile.locator('.status')).toHaveText('Waiting for data', { timeout: 30000 });
  await send(page, 0, [0x00, 101]);
  await expect(tile.locator('.num')).toHaveText('101');
});

test('a strap that goes quiet shows No signal instead of a frozen number', async ({ page }) => {
  await page.goto('/app/');
  await page.getByRole('button', { name: 'Add strap' }).first().click();
  await page.getByRole('dialog', { name: 'Athlete' }).getByRole('button', { name: 'Save' }).click();
  await send(page, 0, [0x00, 99]);
  const tile = page.locator('.tile');
  await expect(tile.locator('.num')).toHaveText('99');
  await expect(tile.locator('.status')).toHaveText('No signal', { timeout: 8000 });
  await expect(tile.locator('.num')).toHaveText('--');
});

test('remembers names per strap and enforces the free cap on real straps', async ({ page }) => {
  await page.goto('/app/');
  for (let i = 0; i < 4; i++) {
    await page.locator('#btn-add').click();
    const dlg = page.getByRole('dialog', { name: 'Athlete' });
    await dlg.getByLabel('Name').fill(`Client ${i + 1}`);
    await dlg.getByRole('button', { name: 'Save' }).click();
  }
  await expect(page.locator('.tile')).toHaveCount(4);
  await page.locator('#btn-add').click();
  await expect(page.getByRole('dialog', { name: 'HR Wall Pro' })).toBeVisible();
  const roster = await page.evaluate(() => JSON.parse(localStorage.getItem('hrw.roster.v1') || '{}'));
  expect(Object.values(roster).map((r: any) => r.profile.name).sort()).toEqual(['Client 1', 'Client 2', 'Client 3', 'Client 4']);
});

test('with Pro, a 5th strap that will not connect says the laptop may be at its Bluetooth limit', async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem('hrw.license.v1', JSON.stringify(k)), makeKey());
  await page.goto('/app/');
  await page.evaluate(() => (window as any).__fake.setRadioLimit(4));
  for (let i = 0; i < 4; i++) {
    await page.locator('#btn-add').click();
    await page.getByRole('dialog', { name: 'Athlete' }).getByRole('button', { name: 'Save' }).click();
  }
  await expect(page.locator('.tile')).toHaveCount(4);
  await page.locator('#btn-add').click();
  await expect(page.locator('#toast')).toContainText('Bluetooth limit', { timeout: 20000 });
  await expect(page.locator('.tile')).toHaveCount(4);
  await expect(page.getByRole('dialog', { name: 'Athlete' })).toBeHidden();
});

test('a reload clears real straps, so a demo never mixes with them', async ({ page }) => {
  await page.goto('/app/');
  await page.getByRole('button', { name: 'Add strap' }).first().click();
  await page.getByRole('dialog', { name: 'Athlete' }).getByRole('button', { name: 'Save' }).click();
  await page.goto('/app/?demo');
  // a reload clears the wall, so the demo starts cleanly and nothing real is mixed in
  await expect(page.locator('.tile')).toHaveCount(4);
  await expect(page.locator('.tile .status').first()).toHaveText('Simulated');
});

test.describe('unsupported browser', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(removeBluetooth);
  });

  test('the laptop check says so and points to the demo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#landing-check')).toContainText('cannot talk to Bluetooth straps');
    await page.goto('/app/');
    await page.getByRole('button', { name: 'Add strap' }).first().click();
    await expect(page.getByRole('dialog', { name: 'Laptop check' })).toContainText('Browser');
  });
});
