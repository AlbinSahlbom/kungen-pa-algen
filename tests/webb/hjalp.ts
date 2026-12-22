import { test as base, expect, type Page } from '@playwright/test';
import type { SaveData } from '../../src/platform/saveData';

/**
 * Varje test misslyckas vid konsolfel, saknade filer eller anrop till externa adresser.
 */
export const test = base.extend<{ allowFailedDownloads: boolean; problems: string[] }>({
  allowFailedDownloads: [false, { option: true }],
  problems: [
    async ({ page, baseURL, allowFailedDownloads }, use) => {
      const problems: string[] = [];
      const origin = new URL(baseURL ?? '').origin;
      page.on('console', (message) => {
        const expected =
          allowFailedDownloads && /Failed to load|Failed to process/.test(message.text());
        if (message.type() === 'error' && !expected) problems.push(`Konsolfel: ${message.text()}`);
      });
      page.on('pageerror', (error) => problems.push(`Fel: ${error.message}`));
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
      });
      page.on('requestfailed', (request) => {
        if (!allowFailedDownloads) problems.push(`Misslyckat anrop: ${request.url()}`);
      });
      page.on('request', (request) => {
        const url = new URL(request.url());
        const external = url.protocol.startsWith('http') && url.origin !== origin;
        if (external) problems.push(`Externt anrop: ${request.url()}`);
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Väntar tills spelet visar en viss skärm. */
export async function skarm(page: Page, name: string): Promise<void> {
  await expect(page.locator('#spel')).toHaveAttribute('aria-label', `Kungen på älgen: ${name}`);
}

/** Trycker på en punkt angiven i spelets egna pixlar. */
export async function tryck(page: Page, x: number, y: number): Promise<void> {
  const box = await page.locator('canvas').boundingBox();
  if (!box) throw new Error('Spelytan syns inte.');
  await page.mouse.click(box.x + (x / 240) * box.width, box.y + (y / 400) * box.height);
  // Ge spelet några bildrutor att reagera.
  await page.waitForTimeout(120);
}

const NYCKEL = 'kungen-pa-algen:sparning';

/** Lägger in sparad data innan spelet startar. Senare omladdningar behåller det som sparats. */
export async function sparaForst(page: Page, data: object): Promise<void> {
  await page.addInitScript(
    ([key, text]) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, text);
    },
    [NYCKEL, JSON.stringify(data)] as const,
  );
}

export async function lasSparat(page: Page): Promise<SaveData> {
  const text = await page.evaluate((key) => localStorage.getItem(key), NYCKEL);
  return JSON.parse(text ?? '{}') as SaveData;
}
