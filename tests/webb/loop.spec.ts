import type { Page } from '@playwright/test';
import { BOSSES } from '../../src/config/bosses';
import { LEVELS, builtLevel } from '../../src/config/levels';
import { priceOf } from '../../src/systems/upgrades';
import { expect, lasSparat, skarm, sparaForst, test, tryck } from './hjalp';

async function startaRunda(page: Page): Promise<void> {
  await page.keyboard.press('Enter');
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
}

test('titel, karta, runda, död, resultat, köp och ny runda', async ({ page }) => {
  await sparaForst(page, { version: 1, gold: 65 });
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
  expect(afterDeath.gold).toBeGreaterThanOrEqual(65);
  expect(afterDeath.records.distance).toBeGreaterThan(0);

  await page.keyboard.press('Enter');
  await skarm(page, 'Kungliga stallet');
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await lasSparat(page)).upgrades.spira).toBe(1);
  expect((await lasSparat(page)).gold).toBe(afterDeath.gold - priceOf('spira', 1));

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

for (const { id, name, content } of LEVELS) {
  if (!content || id === 1) continue;
  const bossName = BOSSES[content.boss].name;
  test(`${name} går att spela från kartan till segern över ${bossName}`, async ({ page }) => {
    // Bossen går igenom alla sina attacker i vanlig fart.
    test.slow();
    await sparaForst(page, { version: 1, unlockedLevel: id });
    await page.goto('./?testlage-sekunder=8&testlage-halsa=100000');
    await skarm(page, 'Titel');
    // Kartan väljer den senast upplåsta banan.
    await startaRunda(page);
    await page.waitForFunction(
      (wanted) => window.testlageVarld?.boss?.def.name === wanted,
      bossName,
      { timeout: 60_000 },
    );
    // Alla attacker i arg form innan bossen besegras.
    await page.waitForFunction(
      () => {
        const boss = window.testlageVarld?.boss;
        if (!boss) return false;
        boss.health = boss.def.health * 0.6;
        return boss.attackIndex >= boss.def.attacks.length;
      },
      null,
      { timeout: 80_000, polling: 50 },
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
    if (builtLevel(id + 1)) {
      await page.waitForFunction((next) => window.testlageVarld?.level?.id === next, id + 1, {
        timeout: 50_000,
      });
    } else {
      await expect(page.locator('#spel')).toHaveAttribute('aria-label', /Resultat/, {
        timeout: 50_000,
      });
      expect((await lasSparat(page)).gold).toBeGreaterThan(60);
    }
    expect((await lasSparat(page)).unlockedLevel).toBe(Math.min(LEVELS.length, id + 1));
  });
}

test('kommande banor laddas i bakgrunden när titeln syns', async ({ page }) => {
  const later: string[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('?testbana')) later.push(response.url());
  });
  await page.goto('./?testlage-extra');
  await skarm(page, 'Titel');
  await expect.poll(() => later.length).toBe(5);
});
