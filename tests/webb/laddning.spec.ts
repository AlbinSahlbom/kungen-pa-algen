import type { Page } from '@playwright/test';
import { LEVELS } from '../../src/config/levels';
import { expect, skarm, sparaForst, test, tryck } from './hjalp';

/** Den första banan utan innehåll. Testläget gör den spelbar med egna filer. */
const OBYGGD = LEVELS.find((level) => level.content === null)?.id ?? LEVELS.length;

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
  await sparaForst(page, { version: 1, unlockedLevel: OBYGGD });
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
  expect(await page.evaluate(() => window.testlageVarld?.level?.id)).toBe(OBYGGD);
});

test('rundan väntar på nästa bana och fortsätter när den är laddad', async ({ page }) => {
  await sparaForst(page, { version: 1, unlockedLevel: OBYGGD - 1 });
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
  await page.waitForFunction((id) => window.testlageVarld?.level?.id === id, OBYGGD);
  expect(await page.evaluate(() => window.testlageVarld?.gold)).toBeGreaterThanOrEqual(gold ?? 0);
});
