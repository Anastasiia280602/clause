import { test as base } from '@playwright/test';

const TEST_PASSWORD = 'TestPass1234!';
const API_BASE = process.env.TEST_BASE_URL || 'https://app.getclause.ru';

// Use unique email per test worker to avoid conflicts
let cachedTokens: { accessToken: string; refreshToken: string } | null = null;

async function getTestTokens(): Promise<{ accessToken: string; refreshToken: string }> {
  if (cachedTokens) return cachedTokens;

  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@clause.dev`;

  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: TEST_PASSWORD, name: 'E2E Test' }),
  });

  const data = await res.json();

  if (!data.accessToken) {
    throw new Error(`Failed to get test tokens: ${JSON.stringify(data)}`);
  }

  cachedTokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
  return cachedTokens;
}

export const test = base.extend<{ authedPage: any; tokens: { accessToken: string; refreshToken: string } }>({
  tokens: async ({}, use) => {
    const tokens = await getTestTokens();
    await use(tokens);
  },
  authedPage: async ({ page, tokens }, use) => {
    await page.addInitScript((t) => {
      localStorage.setItem('clause-access-token', t.accessToken);
      localStorage.setItem('clause-refresh-token', t.refreshToken);
    }, tokens);
    await use(page);
  },
});

export { expect } from '@playwright/test';
