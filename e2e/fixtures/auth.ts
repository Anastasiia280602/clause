import { test as base } from '@playwright/test';

const TEST_PASSWORD = 'TestPass1234!';
const API_BASE = process.env.TEST_BASE_URL || 'https://app.getclause.ru';

// Use unique email per test worker to avoid conflicts
let cachedTokens: { accessToken: string; refreshToken: string } | null = null;

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getTestTokens(): Promise<{ accessToken: string; refreshToken: string }> {
  if (cachedTokens) return cachedTokens;

  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@clause.dev`;

  // Retry up to 3 times with backoff to handle rate limiting
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: TEST_PASSWORD, name: 'E2E Test' }),
    });

    if (res.status === 429) {
      const retryAfter = Number(res.headers.get('retry-after')) || 30;
      console.log(`Rate limited, waiting ${retryAfter}s before retry (attempt ${attempt + 1}/3)`);
      await sleep(retryAfter * 1000);
      continue;
    }

    const data = await res.json();

    if (!data.accessToken) {
      throw new Error(`Failed to get test tokens: ${JSON.stringify(data)}`);
    }

    cachedTokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
    return cachedTokens;
  }

  throw new Error('Failed to get test tokens after 3 retries due to rate limiting');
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
