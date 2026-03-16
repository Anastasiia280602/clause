import { test, expect } from '@playwright/test';

const API = process.env.TEST_BASE_URL || 'https://app.getclause.ru';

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

  // Register
  const regRes = await request.post(`${API}/api/auth/register`, {
    data: { email, password: 'TestPass123!', name: 'E2E' },
  });
  expect(regRes.status()).toBeLessThan(300);
  const regData = await regRes.json();
  expect(regData.accessToken).toBeTruthy();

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
