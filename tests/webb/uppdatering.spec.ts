import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, lasSparat, skarm, sparaForst, test, tryck } from './hjalp';

const PORT = 4175;
const BAS = '/kungen-pa-algen/';
const TYPER: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.xml': 'text/xml',
};

let mapp: string;
let server: Server;

test.use({ baseURL: `http://localhost:${PORT}${BAS}` });

// En egen kopia av den byggda sidan, så att testet kan publicera en ny version av den.
test.beforeEach(async () => {
  mapp = mkdtempSync(join(tmpdir(), 'algen-'));
  cpSync('dist', mapp, { recursive: true });
  server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname.slice(BAS.length);
    try {
      const body = readFileSync(join(mapp, path || 'index.html'));
      const type = TYPER[extname(path) || '.html'] ?? 'application/octet-stream';
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(PORT, resolve));
});

test.afterEach(() => {
  server.closeAllConnections();
  server.close();
  rmSync(mapp, { recursive: true });
});

function publiceraNyVersion(): void {
  const page = join(mapp, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8').replace('<title>', '<meta name="ny"><title>'));
  const worker = join(mapp, 'sw.js');
  const before = readFileSync(worker, 'utf8');
  const after = before.replace(/((?:"index\.html"|index\.html)[^}]*?revision:")[^"]+/, '$1ny');
  const other = before.replace(/(revision:")[^"]+("[^}]*?index\.html)/, '$1ny$2');
  const changed = after !== before ? after : other;
  expect(changed).not.toBe(before);
  writeFileSync(worker, changed);
}

const letaEfterNyVersion = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.update();
  });

for (const besok of ['första besöket', 'ett senare besök']) {
  test(`ny version vid ${besok}: aldrig under en runda, och sparad data finns kvar`, async ({
    page,
  }) => {
    await sparaForst(page, { version: 1, gold: 321, unlockedLevel: 2 });
    await page.goto('./');
    await skarm(page, 'Titel');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    if (besok !== 'första besöket') {
      await page.reload();
      await skarm(page, 'Titel');
    }
    await tryck(page, 120, 303);
    await skarm(page, 'Karta');
    await tryck(page, 50, 372);
    await skarm(page, 'Runda');

    publiceraNyVersion();
    await letaEfterNyVersion(page);
    await page.waitForFunction(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      return registration?.installing === null;
    });
    await page.waitForTimeout(500);
    await skarm(page, 'Runda');
    await expect(page.locator('meta[name="ny"]')).toHaveCount(0);

    await page.keyboard.press('KeyP');
    await skarm(page, 'Paus');
    await tryck(page, 120, 242);
    await skarm(page, 'Resultat');
    await page.keyboard.press('Enter');
    await skarm(page, 'Kungliga stallet');
    const before = await lasSparat(page);
    await tryck(page, 188, 372);
    await skarm(page, 'Karta. Ny version finns');

    await tryck(page, 175, 12);
    await expect(page.locator('meta[name="ny"]')).toHaveCount(1);
    await skarm(page, 'Titel');
    expect(await lasSparat(page)).toEqual(before);
    expect(before.gold).toBeGreaterThanOrEqual(321);
  });
}
