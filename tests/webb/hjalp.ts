import { test as base, expect } from '@playwright/test';

/**
 * Varje test misslyckas vid konsolfel, saknade filer eller anrop till externa adresser.
 */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      const origin = new URL(baseURL ?? '').origin;
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`Konsolfel: ${message.text()}`);
      });
      page.on('pageerror', (error) => problems.push(`Fel: ${error.message}`));
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
      });
      page.on('requestfailed', (request) => {
        problems.push(`Misslyckat anrop: ${request.url()}`);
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
