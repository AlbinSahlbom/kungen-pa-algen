import { expect, skarm, test, tryck } from './hjalp';

test('den byggda versionen startar under /kungen-pa-algen/', async ({ page }) => {
  const files: string[] = [];
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.protocol.startsWith('http')) files.push(url.pathname);
  });
  await page.goto('./');
  await skarm(page, 'Titel');
  await expect.poll(() => files.some((file) => /grund-.*\.png$/.test(file))).toBe(true);
  await expect.poll(() => files.some((file) => /musik-titel-.*\.mp3$/.test(file))).toBe(true);
  expect(files.every((file) => file.startsWith('/kungen-pa-algen/'))).toBe(true);
});

test('spelet går att pausa och pausas när fliken göms', async ({ page }) => {
  await page.goto('./');
  await skarm(page, 'Titel');
  await tryck(page, 120, 303);
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
  await page.keyboard.press('KeyP');
  await skarm(page, 'Paus');
  await page.keyboard.press('Escape');
  await skarm(page, 'Runda');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await skarm(page, 'Paus');
});

test('en avslutad runda ger en resultatskärm och sparas', async ({ page }) => {
  await page.goto('./');
  await skarm(page, 'Titel');
  await tryck(page, 120, 303);
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
  await page.waitForTimeout(1500);
  await page.keyboard.press('KeyP');
  await skarm(page, 'Paus');
  await tryck(page, 120, 242);
  await skarm(page, 'Resultat');
  const saved = await page.evaluate(() => localStorage.getItem('kungen-pa-algen:sparning'));
  expect(JSON.parse(saved ?? '{}').records.distance).toBeGreaterThan(0);
});

test('testläget finns inte i den publicerade versionen', async ({ page, request }) => {
  await page.goto('./');
  const scripts = await page
    .locator('script[src]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLScriptElement).src));
  expect(scripts.length).toBeGreaterThan(0);
  for (const script of scripts) {
    expect(await (await request.get(script)).text()).not.toMatch(/testlage/i);
  }
});
