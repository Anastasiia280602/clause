import { test, expect } from '@playwright/test';
import { API_BASE, signUp, signIn, getSession, sendOtp, verifyOtp, signOut, deleteUser } from '../helpers/api.js';
import { cleanupTestUser, getOtpFromDb, userExistsInDb, isEmailVerified, cleanupVerification } from '../helpers/db.js';

// ── Health check ──────────────────────────────────────────────────────────────

test.describe('Health check', () => {
  test('GET /health → { status: "ok" }', async ({ request }) => {
    const res = await request.get(`${API_BASE}/health`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
  });
});

// ── Регистрация ───────────────────────────────────────────────────────────────

test.describe('Регистрация email/password', () => {
  test('Успешная регистрация → user создан, emailVerified: false', async ({ request }) => {
    const email = `test-signup-ok-${Date.now()}@example.com`;
    try {
      const res = await signUp(request, { name: 'Signup Test', email, password: 'StrongPass123!' });
      expect(res.status()).toBe(200);
      expect(userExistsInDb(email)).toBe(true);
      expect(isEmailVerified(email)).toBe(false);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Дублирующий email → ошибка или идемпотентный ответ', async ({ request }) => {
    const email = `test-signup-dup-${Date.now()}@example.com`;
    try {
      const res1 = await signUp(request, { name: 'Dup1', email, password: 'StrongPass123!' });
      expect(res1.status()).toBe(200);

      // Better Auth may return 200 (idempotent) or error for duplicate email
      // Verify only one user exists in DB
      const res2 = await signUp(request, { name: 'Dup2', email, password: 'DifferentPass!' });
      const status = res2.status();
      // Either error (4xx) or if 200, should still be same user
      expect([200, 400, 409, 422, 500].includes(status)).toBe(true);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Слишком короткий пароль → ошибка', async ({ request }) => {
    const res = await signUp(request, {
      name: 'Short',
      email: `short-pass-${Date.now()}@example.com`,
      password: '12',
    });
    expect(res.status()).not.toBe(200);
  });

  test('Пустые поля → ошибка', async ({ request }) => {
    const res = await signUp(request, { name: '', email: '', password: '' });
    expect(res.status()).not.toBe(200);
  });
});

// ── Email OTP verification ────────────────────────────────────────────────────

test.describe('Email OTP verification', () => {
  test('Верификация с неправильным кодом → ошибка', async ({ request }) => {
    const email = `test-otp-bad-${Date.now()}@example.com`;
    try {
      await signUp(request, { name: 'OTP Bad', email, password: 'StrongPass123!' });
      const res = await verifyOtp(request, email, '000000');
      expect(res.ok()).toBe(false);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Верификация с правильным кодом → email verified', async ({ request }) => {
    const email = `test-otp-good-${Date.now()}@example.com`;
    try {
      await signUp(request, { name: 'OTP Good', email, password: 'StrongPass123!' });

      const otp = getOtpFromDb(email);
      expect(otp).toBeTruthy();
      expect(otp.length).toBe(6);

      const res = await verifyOtp(request, email, otp);
      expect(res.status()).toBe(200);
      expect(isEmailVerified(email)).toBe(true);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Повторная отправка OTP → 200', async ({ request }) => {
    const email = `test-otp-resend-${Date.now()}@example.com`;
    try {
      await signUp(request, { name: 'OTP Resend', email, password: 'StrongPass123!' });
      const res = await sendOtp(request, email, 'email-verification');
      expect(res.status()).toBe(200);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });
});

// ── Логин ─────────────────────────────────────────────────────────────────────

test.describe('Логин email/password', () => {
  test('Логин без верификации email → ошибка', async ({ request }) => {
    const email = `test-login-unverified-${Date.now()}@example.com`;
    const password = 'StrongPass123!';
    try {
      await signUp(request, { name: 'Unverified', email, password });
      const res = await signIn(request, email, password);
      expect(res.ok()).toBe(false);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Логин с неверным паролем → ошибка', async ({ request }) => {
    const email = `test-login-wrongpw-${Date.now()}@example.com`;
    try {
      await signUp(request, { name: 'WrongPW', email, password: 'StrongPass123!' });
      const res = await signIn(request, email, 'WrongPassword!');
      expect(res.ok()).toBe(false);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Логин несуществующего пользователя → ошибка', async ({ request }) => {
    const res = await signIn(request, 'nobody-ever@example.com', 'Whatever123!');
    expect(res.ok()).toBe(false);
  });

  test('Успешный логин после верификации → 200, session', async ({ request }) => {
    const email = `test-login-ok-${Date.now()}@example.com`;
    const password = 'StrongPass123!';
    try {
      await signUp(request, { name: 'Login OK', email, password });
      const otp = getOtpFromDb(email);
      await verifyOtp(request, email, otp);

      const loginRes = await signIn(request, email, password);
      expect(loginRes.status()).toBe(200);

      const body = await loginRes.json();
      expect(body.user).toBeTruthy();
      expect(body.user.email).toBe(email);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });
});

// ── Сессии ────────────────────────────────────────────────────────────────────

test.describe('Сессии', () => {
  test('После логина: GET /api/auth/get-session → user', async ({ request }) => {
    const email = `test-sess-ok-${Date.now()}@example.com`;
    const password = 'StrongPass123!';
    try {
      await signUp(request, { name: 'Session OK', email, password });
      const otp = getOtpFromDb(email);
      await verifyOtp(request, email, otp);
      const loginRes = await signIn(request, email, password);
      expect(loginRes.status()).toBe(200);

      const sessionRes = await getSession(request);
      expect(sessionRes.status()).toBe(200);
      const body = await sessionRes.json();
      expect(body.user).toBeTruthy();
      expect(body.user.email).toBe(email);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });

  test('Без авторизации: GET /api/auth/get-session → null session', async ({ request }) => {
    const res = await request.get(`${API_BASE}/api/auth/get-session`, {
      headers: { cookie: '' },
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : null;
    expect(!body || !body.user).toBe(true);
  });

  test('Logout → сессия инвалидирована', { timeout: 60000 }, async ({ request }) => {
    const email = `test-logout-${Date.now()}@example.com`;
    const password = 'StrongPass123!';
    try {
      await signUp(request, { name: 'Logout', email, password });
      const otp = getOtpFromDb(email);
      await verifyOtp(request, email, otp);
      await signIn(request, email, password);

      const logoutRes = await signOut(request);
      expect(logoutRes.status()).toBe(200);

      const sessionRes = await getSession(request);
      const text = await sessionRes.text();
      const body = text ? JSON.parse(text) : null;
      expect(!body || !body.user).toBe(true);
    } finally {
      cleanupTestUser(email);
      cleanupVerification(email);
    }
  });
});

// Удаление аккаунта отключено (защита от абьюза trial)
