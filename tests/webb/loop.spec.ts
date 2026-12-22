import type { Page } from '@playwright/test';
import { expect, lasSparat, skarm, sparaForst, test, tryck } from './hjalp';

async function startaRunda(page: Page): Promise<void> {
  await page.keyboard.press('Enter');
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
}

test('titel, karta, runda, död, resultat, köp och ny runda', async ({ page }) => {
  await sparaForst(page, { version: 1, gold: 45 });
  await page.goto('./?testlage-halsa=20');
  await skarm(page, 'Titel');
  await startaRunda(page);

  // Rid uppåt mot vargarna tills kungen dör.
  await page.keyboard.down('ArrowUp');
  await expect(page.locator('#spel')).toHaveAttribute('aria-label', /Resultat/, {
    timeout: 45_000,
  });
  await page.keyboard.up('ArrowUp');
  const afterDeath = await lasSparat(page);
  expect(afterDeath.gold).toBeGreaterThanOrEqual(45);
  expect(afterDeath.records.distance).toBeGreaterThan(0);

  await page.keyboard.press('Enter');
  await skarm(page, 'Kungliga stallet');
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await lasSparat(page)).upgrades.spira).toBe(1);
  expect((await lasSparat(page)).gold).toBe(afterDeath.gold - 40);

  await tryck(page, 188, 372);
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
});

test('en besegrad boss låser upp nästa bana och rundan fortsätter där', async ({ page }) => {
  await page.goto('./?testlage-sekunder=2&testlage-boss=1&testlage-halsa=100000');
  await skarm(page, 'Titel');
  await startaRunda(page);
  await page.waitForFunction(() => window.testlageVarld?.level?.id === 2, null, {
    timeout: 50_000,
  });
  await skarm(page, 'Runda');
  await page.waitForTimeout(1500);
  expect((await lasSparat(page)).unlockedLevel).toBe(2);
});

test('Dimmiga myren går att spela från kartan till segern över Myrkäringen', async ({ page }) => {
  // Bossen går igenom alla sina attacker i vanlig fart.
  test.slow();
  await sparaForst(page, { version: 1, unlockedLevel: 2 });
  await page.goto('./?testlage-sekunder=8&testlage-halsa=100000');
  await skarm(page, 'Titel');
  // Kartan väljer den senast upplåsta banan.
  await startaRunda(page);
  await page.waitForFunction(() => window.testlageVarld?.boss?.def.name === 'Myrkäringen', null, {
    timeout: 50_000,
  });
  // Låt bossen gå igenom alla sina attacker i arg form innan den besegras.
  await page.evaluate(() => {
    const boss = window.testlageVarld?.boss;
    if (boss) boss.health = boss.def.health * 0.6;
  });
  await page.waitForFunction(
    () => {
      const world = window.testlageVarld;
      if (!world?.boss) return false;
      world.boss.health = Math.max(world.boss.health, 1000);
      return world.boss.attackIndex >= 3;
    },
    null,
    { timeout: 50_000, polling: 50 },
  );
  await page.evaluate(() => {
    const world = window.testlageVarld;
    if (!world?.boss) return;
    world.boss.health = 1;
    // Följ bossen i sidled, så att nästa spira träffar.
    window.setInterval(() => {
      if (world.boss) world.player.x = world.boss.x;
    }, 16);
  });
  await expect(page.locator('#spel')).toHaveAttribute('aria-label', /Resultat/, {
    timeout: 50_000,
  });
  const saved = await lasSparat(page);
  expect(saved.unlockedLevel).toBe(3);
  expect(saved.gold).toBeGreaterThan(60);
});

test('kommande banor laddas i bakgrunden när titeln syns', async ({ page }) => {
  const later: string[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('?testbana')) later.push(response.url());
  });
  await page.goto('./?testlage-extra');
  await skarm(page, 'Titel');
  await expect.poll(() => later.length).toBe(5);
});
