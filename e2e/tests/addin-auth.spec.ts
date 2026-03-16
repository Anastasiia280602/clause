import { test, expect } from '@playwright/test';
import { API_BASE } from '../helpers/api.js';

test.describe('Addin OAuth polling', () => {
  test('POST /api/addin-auth/init → sessionCode + authUrl', async ({ request }) => {
    const res = await request.post(`${API_BASE}/api/addin-auth/init`, {
      data: { provider: 'google' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.sessionCode).toBeTruthy();
    expect(body.authUrl).toBeTruthy();
    expect(body.authUrl).toContain('google');
  });

  test('POST /api/addin-auth/init с yandex → OK', async ({ request }) => {
    const res = await request.post(`${API_BASE}/api/addin-auth/init`, {
      data: { provider: 'yandex' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.sessionCode).toBeTruthy();
    expect(body.authUrl).toContain('yandex');
  });

  test('POST /api/addin-auth/init с невалидным провайдером → 400', async ({ request }) => {
    const res = await request.post(`${API_BASE}/api/addin-auth/init`, {
      data: { provider: 'invalid' },
    });
    expect(res.status()).toBe(400);
  });

  test('GET /api/addin-auth/poll pending → { status: "pending" }', async ({ request }) => {
    // Init first to get a code
    const initRes = await request.post(`${API_BASE}/api/addin-auth/init`, {
      data: { provider: 'google' },
    });
    const { sessionCode } = await initRes.json();

    const pollRes = await request.get(`${API_BASE}/api/addin-auth/poll?code=${sessionCode}`);
    expect(pollRes.status()).toBe(200);
    const body = await pollRes.json();
    expect(body.status).toBe('pending');
  });

  test('GET /api/addin-auth/poll с несуществующим кодом → 404', async ({ request }) => {
    const res = await request.get(`${API_BASE}/api/addin-auth/poll?code=nonexistent-code`);
    expect(res.status()).toBe(404);
  });

  test('GET /api/addin-auth/poll без кода → 400', async ({ request }) => {
    const res = await request.get(`${API_BASE}/api/addin-auth/poll`);
    expect(res.status()).toBe(400);
  });
});
