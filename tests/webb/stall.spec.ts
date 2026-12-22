import { priceOf } from '../../src/systems/upgrades';
import { expect, lasSparat, skarm, sparaForst, test, tryck } from './hjalp';

test('stallet går att styra med tangentbord och pekskärm, och köp sparas', async ({ page }) => {
  await sparaForst(page, { version: 1, gold: 500 });
  await page.goto('./');
  await skarm(page, 'Titel');
  await tryck(page, 120, 303);
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
  await page.keyboard.press('KeyP');
  await skarm(page, 'Paus');
  await tryck(page, 120, 242);
  await skarm(page, 'Resultat');
  await page.keyboard.press('Enter');
  await skarm(page, 'Kungliga stallet');

  // Två snabba tryck ska bara ge ett köp.
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await lasSparat(page)).upgrades.spira).toBe(1);
  await page.waitForTimeout(600);
  expect((await lasSparat(page)).upgrades.spira).toBe(1);

  // Ett tryck på en ruta väljer bara. Köpet görs med knappen.
  const goldBefore = (await lasSparat(page)).gold;
  await tryck(page, 180, 150);
  await page.waitForTimeout(100);
  expect((await lasSparat(page)).gold).toBe(goldBefore);
  await tryck(page, 70, 372);
  await expect.poll(async () => (await lasSparat(page)).upgrades.hovar).toBe(1);
  expect((await lasSparat(page)).gold).toBe(goldBefore - priceOf('hovar', 1));
});
