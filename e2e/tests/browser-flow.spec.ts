import { test, expect } from '../fixtures/auth';

test.describe('Browser flow', () => {
  test('login page renders', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
  });

  test('unauthenticated → redirect to /login', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('**/login**');
  });

  test('authenticated dashboard loads', async ({ authedPage }) => {
    await authedPage.goto('/dashboard');
    await authedPage.waitForTimeout(3000);
    // Either we're on dashboard or we got redirected to login (token issue)
    const url = authedPage.url();
    const onDashboard = url.includes('/dashboard');
    if (!onDashboard) {
      console.log('AUTH FAILED: redirected to', url);
    }
    expect(onDashboard).toBeTruthy();
  });

  test('dashboard settings page', async ({ authedPage }) => {
    await authedPage.goto('/dashboard/settings');
    await authedPage.waitForTimeout(3000);
    await expect(authedPage.getByRole('heading', { name: /настройки/i })).toBeVisible({ timeout: 10000 });
  });

  test('dashboard billing page', async ({ authedPage }) => {
    await authedPage.goto('/dashboard/billing');
    await authedPage.waitForTimeout(3000);
    await expect(authedPage.getByRole('heading', { name: /оплата/i })).toBeVisible({ timeout: 10000 });
  });

  test('logout works', async ({ authedPage }) => {
    await authedPage.goto('/dashboard/settings');
    await authedPage.waitForTimeout(3000);
    const logoutBtn = authedPage.locator('button:has-text("Выйти")').first();
    await logoutBtn.click();
    await authedPage.waitForURL('**/login**', { timeout: 10000 });
  });
});
