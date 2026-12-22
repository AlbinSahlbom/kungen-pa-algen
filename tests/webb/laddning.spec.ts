import type { Page } from '@playwright/test';
import { expect, skarm, sparaForst, test, tryck } from './hjalp';

/** Här är misslyckade nedladdningar en del av testet, så bara programfel räknas. */
test.use({ allowFailedDownloads: true });

async function stoppa(page: Page, pattern: RegExp): Promise<void> {
  await page.route(pattern, (route) => route.abort());
}

test('misslyckad start visar Försök igen', async ({ page }) => {
  await stoppa(page, /bana1-mark/);
  await page.goto('./');
  await skarm(page, 'Försök igen');
  await page.unrouteAll();
  await tryck(page, 120, 200);
  await skarm(page, 'Titel');
});

test('en bana från kartan som inte är laddad visar laddningsskärm och Försök igen', async ({
  page,
}) => {
  await sparaForst(page, { version: 1, unlockedLevel: 3 });
  await stoppa(page, /\?testbana$/);
  await page.goto('./?testlage-extra');
  await skarm(page, 'Titel');
  await page.keyboard.press('Enter');
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Försök igen');
  await page.unrouteAll();
  await page.keyboard.press('Enter');
  await skarm(page, 'Runda');
  expect(await page.evaluate(() => window.testlageVarld?.level?.id)).toBe(3);
});

test('rundan väntar på nästa bana och fortsätter när den är laddad', async ({ page }) => {
  await sparaForst(page, { version: 1, unlockedLevel: 2 });
  await stoppa(page, /\?testbana$/);
  await page.goto('./?testlage-extra&testlage-sekunder=2&testlage-boss=1&testlage-halsa=100000');
  await skarm(page, 'Titel');
  await page.keyboard.press('Enter');
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
  await expect(page.locator('#spel')).toHaveAttribute('aria-label', /Försök igen/, {
    timeout: 50_000,
  });
  const gold = await page.evaluate(() => window.testlageVarld?.gold);
  await page.unrouteAll();
  await page.keyboard.press('Enter');
  await skarm(page, 'Runda');
  await page.waitForFunction(() => window.testlageVarld?.level?.id === 3);
  expect(await page.evaluate(() => window.testlageVarld?.gold)).toBeGreaterThanOrEqual(gold ?? 0);
});
