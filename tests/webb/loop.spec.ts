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

test('en besegrad boss låser upp nästa bana och avslutar med seger', async ({ page }) => {
  await page.goto('./?testlage-sekunder=2&testlage-boss=1&testlage-halsa=100000');
  await skarm(page, 'Titel');
  await startaRunda(page);
  await expect(page.locator('#spel')).toHaveAttribute('aria-label', /Resultat/, {
    timeout: 50_000,
  });
  const saved = await lasSparat(page);
  expect(saved.unlockedLevel).toBe(2);
  expect(saved.gold).toBeGreaterThan(30);
});

test('nästa bana laddas i bakgrunden och tar vid efter bossen', async ({ page }) => {
  const later: string[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('?testbana')) later.push(response.url());
  });
  await page.goto('./?testlage-tva&testlage-sekunder=2&testlage-boss=1&testlage-halsa=100000');
  await skarm(page, 'Titel');
  // Bana 2 hämtas först när bana 1 är klar och titeln syns.
  await expect.poll(() => later.length).toBe(5);
  await startaRunda(page);
  await page.waitForFunction(() => window.testlageVarld?.level?.id === 2, null, {
    timeout: 50_000,
  });
  await skarm(page, 'Runda');
});
