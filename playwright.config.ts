import { defineConfig } from '@playwright/test';

const PUBLISHED = 4173;
const TEST_MODE = 4174;
const TEST_MODE_FILES = ['**/loop.spec.ts', '**/laddning.spec.ts'];
const url = (port: number): string => `http://localhost:${port}/kungen-pa-algen/`;
const serve = (port: number, folder: string) => ({
  command:
    `node node_modules/vite/bin/vite.js preview --outDir ${folder} ` +
    `--port ${port} --strictPort --bypass-lock`,
  port,
  reuseExistingServer: false,
});

export default defineConfig({
  testDir: 'tests/webb',
  timeout: 60_000,
  workers: 1,
  forbidOnly: Boolean(process.env['CI']),
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    trace: 'retain-on-failure',
    // PW_CHROMIUM pekar ut en redan installerad webbläsare i miljöer utan nedladdning.
    launchOptions: process.env['PW_CHROMIUM'] ? { executablePath: process.env['PW_CHROMIUM'] } : {},
  },
  projects: [
    {
      name: 'publicerad',
      testIgnore: TEST_MODE_FILES,
      use: { baseURL: url(PUBLISHED) },
    },
    {
      name: 'testlage',
      testMatch: TEST_MODE_FILES,
      use: { baseURL: url(TEST_MODE) },
    },
  ],
  webServer: [serve(PUBLISHED, 'dist'), serve(TEST_MODE, 'dist-test')],
});
