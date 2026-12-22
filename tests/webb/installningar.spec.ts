import type { Page } from '@playwright/test';
import { exportCode } from '../../src/platform/saveCode';
import { defaultSave } from '../../src/platform/saveData';
import { expect, lasSparat, skarm, sparaForst, test, tryck } from './hjalp';

async function oppna(page: Page): Promise<void> {
  await page.goto('./');
  await skarm(page, 'Titel');
  await tryck(page, 120, 323);
  await skarm(page, 'Inställningar');
}

test('inställningar sparas direkt', async ({ page }) => {
  await oppna(page);
  await tryck(page, 120, 73);
  await tryck(page, 120, 181);
  await expect
    .poll(async () => (await lasSparat(page)).settings)
    .toMatchObject({ music: false, hornSide: 'left' });
});

test('import ersätter sparningen men en ogiltig kod ändrar ingenting', async ({ page }) => {
  await sparaForst(page, { version: 1, gold: 42 });
  await oppna(page);
  await tryck(page, 120, 263);
  await page.getByLabel('Kod').fill('ALG1-trasig-kod');
  await page.getByRole('button', { name: 'Importera' }).click();
  await expect(page.getByRole('status')).toContainText('ogiltig');
  expect((await lasSparat(page)).gold).toBe(42);

  await page.getByLabel('Kod').fill(exportCode({ ...defaultSave(), gold: 900 }));
  await page.getByRole('button', { name: 'Importera' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await lasSparat(page)).gold).toBe(900);

  await tryck(page, 120, 227);
  await expect(page.getByLabel('Kod')).toHaveValue(/^ALG1-/);
  await page.getByRole('button', { name: 'Stäng' }).click();
});

test('nollställning frågar först', async ({ page }) => {
  await sparaForst(page, { version: 1, gold: 42 });
  await oppna(page);
  await tryck(page, 120, 299);
  await tryck(page, 70, 228);
  expect((await lasSparat(page)).gold).toBe(42);
  await tryck(page, 120, 299);
  await tryck(page, 170, 228);
  await expect.poll(async () => (await lasSparat(page)).gold).toBe(0);
});
