import { test, expect } from '@playwright/test';

const API = process.env.TEST_BASE_URL || 'https://app.getclause.ru';

test.describe('API tests', () => {
  test('health endpoint', async ({ request }) => {
    const res = await request.get(`${API}/health`);
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(json.status).toBe('ok');
  });

  test('auth/me requires token', async ({ request }) => {
    const res = await request.get(`${API}/api/auth/me`);
    expect(res.status()).toBe(401);
  });

  test('register + login flow', async ({ request }) => {
    const email = `e2e-${Date.now()}@clause.dev`;

    // Register with retry for rate limiting
    let regData: any;
    for (let attempt = 0; attempt < 3; attempt++) {
      const regRes = await request.post(`${API}/api/auth/register`, {
        data: { email, password: 'TestPass123!', name: 'E2E' },
      });
      if (regRes.status() === 429) {
        await new Promise(r => setTimeout(r, 30000));
        continue;
      }
      expect(regRes.status()).toBeLessThan(300);
      regData = await regRes.json();
      break;
    }
    expect(regData?.accessToken).toBeTruthy();

    // Login
    const loginRes = await request.post(`${API}/api/auth/login`, {
      data: { email, password: 'TestPass123!' },
    });
    expect(loginRes.status()).toBe(200);

    // Me with token
    const meRes = await request.get(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${regData.accessToken}` },
    });
    expect(meRes.status()).toBe(200);
    const me = await meRes.json();
    expect(me.email).toBe(email);
  });

  test('chat API requires auth — POST /api/sessions returns 401', async ({ request }) => {
    const res = await request.post(`${API}/api/sessions`, {
      data: {},
    });
    expect(res.status()).toBe(401);
  });

  test('register validation — short password returns error', async ({ request }) => {
    const email = `e2e-short-${Date.now()}@clause.dev`;
    const res = await request.post(`${API}/api/auth/register`, {
      data: { email, password: '123', name: 'E2E' },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });

  test('register validation — invalid email returns error', async ({ request }) => {
    const res = await request.post(`${API}/api/auth/register`, {
      data: { email: 'not-an-email', password: 'TestPass123!', name: 'E2E' },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });

  // Run rate limiting test last — it deliberately exhausts the rate limit
  test('rate limiting — rapid login requests eventually return 429', async ({ request }) => {
    const email = `e2e-rate-${Date.now()}@clause.dev`;
    const password = 'WrongPass999!';

    let got429 = false;

    // Send requests in batches to trigger rate limiting
    for (let batch = 0; batch < 5 && !got429; batch++) {
      const promises = Array.from({ length: 25 }, () =>
        request.post(`${API}/api/auth/login`, {
          data: { email, password },
        })
      );
      const responses = await Promise.all(promises);
      for (const res of responses) {
        if (res.status() === 429) {
          got429 = true;
          break;
        }
      }
    }

    expect(got429).toBeTruthy();
  });
});
