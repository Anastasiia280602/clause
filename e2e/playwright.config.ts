import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 90000,
  retries: 0,
  use: {
    baseURL: process.env.TEST_BASE_URL || 'https://app.getclause.ru',
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
  workers: 1,
  projects: [
    { name: 'browser-flow', testMatch: 'browser-flow.spec.ts' },
    { name: 'addin-flow', testMatch: 'addin-flow.spec.ts' },
    { name: 'api', testMatch: 'api.spec.ts' },
    { name: 'auth-api', testMatch: 'auth-api.spec.ts' },
    { name: 'auth-ui', testMatch: 'auth-ui.spec.ts' },
    { name: 'protected-routes', testMatch: 'protected-routes.spec.ts' },
    { name: 'addin-auth', testMatch: 'addin-auth.spec.ts' },
  ],
});
