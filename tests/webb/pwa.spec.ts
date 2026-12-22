import { expect, skarm, test, tryck } from './hjalp';

interface Manifest {
  start_url: string;
  scope: string;
  display: string;
  orientation: string;
  icons: { src: string; sizes: string; purpose?: string }[];
}

test('spelet går att installera i helskärm och stående läge', async ({ page, request }) => {
  await page.goto('./');
  await skarm(page, 'Titel');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const url = new URL(href ?? '', page.url());
  const manifest = (await (await request.get(url.href)).json()) as Manifest;
  expect(manifest).toMatchObject({
    start_url: '/kungen-pa-algen/',
    scope: '/kungen-pa-algen/',
    display: 'fullscreen',
    orientation: 'portrait',
  });
  expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  for (const { src, sizes } of manifest.icons) {
    const actual = await page.evaluate(async (address) => {
      const image = new Image();
      image.src = address;
      await image.decode();
      return `${image.naturalWidth}x${image.naturalHeight}`;
    }, new URL(src, url).href);
    expect(actual).toBe(sizes);
  }

  // Webbläsarens egen bedömning av om något hindrar installation.
  const client = await page.context().newCDPSession(page);
  const { installabilityErrors } = await client.send('Page.getInstallabilityErrors');
  const reasons = installabilityErrors.map((error) => error.errorId);
  // Testerna körs i ett privat fönster, där ingenting går att installera.
  expect(reasons.filter((reason) => reason !== 'in-incognito')).toEqual([]);
});

test('spelet går att ladda om och spela utan nätverk', async ({ page, context }) => {
  await page.goto('./');
  await skarm(page, 'Titel');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));

  await context.setOffline(true);
  await page.reload();
  await skarm(page, 'Titel');
  await tryck(page, 120, 303);
  await skarm(page, 'Karta');
  await tryck(page, 50, 372);
  await skarm(page, 'Runda');
  await page.waitForTimeout(3000);
  await skarm(page, 'Runda');
  await context.setOffline(false);
});
