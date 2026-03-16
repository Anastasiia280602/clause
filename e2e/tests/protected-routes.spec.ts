import { test, expect } from '@playwright/test';
import { API_BASE, signUp, signIn, verifyOtp } from '../helpers/api.js';
import { cleanupTestUser, getOtpFromDb, cleanupVerification } from '../helpers/db.js';

test.describe('Защищённые роуты', () => {
  test('POST /api/sessions без auth → 401', async ({ request }) => {
    const res = await request.post(`${API_BASE}/api/sessions`, {
      headers: { 'content-type': 'application/json' },
      data: { text: 'test document' },
    });
    expect(res.status()).toBe(401);
  });

  test('POST /api/sessions с auth → не 401', async ({ request }) => {
    const email = `test-protected-${Date.now()}@example.com`;
    const password = 'StrongPass123!';

    await signUp(request, { name: 'Protected Test', email, password });
    const otp = getOtpFromDb(email);
    await verifyOtp(request, email, otp);
    await signIn(request, email, password);

    // Send plain text to create session (using JSON content-type)
    const res = await request.post(`${API_BASE}/api/sessions`, {
      headers: { 'content-type': 'application/json' },
      data: { text: 'Тестовый документ для проверки авторизации' },
    });
    // Should not be 401 (might be 200/201 or some other status, but NOT 401)
    expect(res.status()).not.toBe(401);

    cleanupTestUser(email);
    cleanupVerification(email);
  });
});
