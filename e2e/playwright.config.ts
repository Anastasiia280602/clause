import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  use: {
    baseURL: process.env.TEST_BASE_URL || 'https://app.getclause.ru',
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'browser-flow', testMatch: 'browser-flow.spec.ts' },
    { name: 'addin-flow', testMatch: 'addin-flow.spec.ts' },
    { name: 'api', testMatch: 'api.spec.ts' },
  ],
});
