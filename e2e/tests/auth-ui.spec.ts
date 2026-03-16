import { test, expect } from '@playwright/test';
import { cleanupTestUser, cleanupVerification } from '../helpers/db';

const FRONTEND_URL = 'https://localhost:5173';

test.use({
  ignoreHTTPSErrors: true,
  baseURL: FRONTEND_URL,
});

test.describe('Auth Screen', () => {
  test('Отображается при открытии без авторизации', async ({ page }) => {
    await page.goto('/');
    // Should show auth screen with login/register form
    await expect(page.getByText(/вход|войти|авторизация/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('Переключение между вкладками Вход / Регистрация', async ({ page }) => {
    await page.goto('/');

    // Find and click "Регистрация" tab
    const registerTab = page.getByText(/зарегистрируйтесь|регистрация/i).first();
    await expect(registerTab).toBeVisible({ timeout: 10000 });
    await registerTab.click();

    // Should show name field in registration form
    await expect(page.getByPlaceholder(/имя/i).first()).toBeVisible();

    // Switch back to login
    const loginTab = page.getByText(/войдите|вход/i).first();
    await loginTab.click();
  });

  test('Форма регистрации: имя, email, password', async ({ page }) => {
    await page.goto('/');

    const registerTab = page.getByText(/зарегистрируйтесь|регистрация/i).first();
    await expect(registerTab).toBeVisible({ timeout: 10000 });
    await registerTab.click();

    // Check form fields exist
    await expect(page.getByPlaceholder(/имя/i).first()).toBeVisible();
    await expect(page.getByPlaceholder(/email/i).first()).toBeVisible();
    await expect(page.getByPlaceholder(/пароль/i).first()).toBeVisible();
  });

  test('Кнопки OAuth отображаются', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/google/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/яндекс|yandex/i).first()).toBeVisible();
  });
});

test.describe('Verify Screen', () => {
  test('После регистрации показывается экран ввода OTP', async ({ page }) => {
    await page.goto('/');

    // Switch to registration
    const registerTab = page.getByText(/зарегистрируйтесь|регистрация/i).first();
    await expect(registerTab).toBeVisible({ timeout: 10000 });
    await registerTab.click();

    // Fill form
    const testEmail = `test-ui-${Date.now()}@example.com`;
    await page.getByPlaceholder(/имя/i).first().fill('UI Test');
    await page.getByPlaceholder(/email/i).first().fill(testEmail);
    await page.getByPlaceholder(/пароль/i).first().fill('TestPassword123!');

    // Check consent checkbox if present
    const checkbox = page.locator('input[type="checkbox"]').first();
    if (await checkbox.isVisible()) {
      await checkbox.check();
    }

    // Submit
    const submitBtn = page.getByRole('button', { name: /зарегистрироваться|создать/i }).first();
    await submitBtn.click();

    // Should show OTP verification screen
    await expect(page.getByText(/код|подтверждение|otp/i).first()).toBeVisible({ timeout: 15000 });

    // Cleanup
    cleanupTestUser(testEmail);
    cleanupVerification(testEmail);
  });
});

test.describe('Reset Password', () => {
  test('Ссылка "Забыли пароль?" ведёт на экран сброса', async ({ page }) => {
    await page.goto('/');

    const forgotLink = page.getByText(/забыли пароль/i).first();
    await expect(forgotLink).toBeVisible({ timeout: 10000 });
    await forgotLink.click();

    // Should show email input for password reset
    await expect(page.getByPlaceholder(/email/i).first()).toBeVisible();
  });
});
