import { expect, test } from './hjalp';

test('den byggda versionen startar under /kungen-pa-algen/', async ({ page }) => {
  const files: string[] = [];
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.protocol.startsWith('http')) files.push(url.pathname);
  });
  await page.goto('./');
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => files.some((file) => /testbild-.*\.png$/.test(file))).toBe(true);
  await expect.poll(() => files.some((file) => /testljud-.*\.wav$/.test(file))).toBe(true);
  expect(files.every((file) => file.startsWith('/kungen-pa-algen/'))).toBe(true);
  await page.locator('canvas').click();
  await page.waitForTimeout(300);
});
