import { test, expect } from '../fixtures/auth';

test.describe('Browser flow', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('https://getclause.ru');
    await page.waitForLoadState('networkidle');
    const text = await page.textContent('body');
    expect(text).toContain('Не пропустите');
  });

  test('login page renders', async ({ page }) => {
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
  });

  test('login page has back link to landing', async ({ page }) => {
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    const backLink = page.locator('a[href="https://getclause.ru"]');
    await expect(backLink).toBeVisible();
  });

  test('authenticated user sees install guide (no Office)', async ({ authedPage }) => {
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    // Without Office.js → should see install guide
    const text = await authedPage.textContent('body');
    const hasInstallGuide = text?.includes('установите') || text?.includes('Microsoft Word') || text?.includes('AppSource');
    expect(hasInstallGuide).toBeTruthy();
  });

  test('logout works', async ({ authedPage }) => {
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    // Find logout in menu
    const menuBtn = authedPage.locator('.chat-header__menu-btn, button[aria-label*="меню"], .hamburger').first();
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await authedPage.waitForTimeout(500);
    }
    const logoutBtn = authedPage.locator('button:has-text("Выйти"), a:has-text("Выйти")').first();
    await logoutBtn.click({ timeout: 5000 });
    await authedPage.waitForTimeout(3000);
    // Should see login
    await expect(authedPage.getByRole('button', { name: 'Войти', exact: true })).toBeVisible({ timeout: 10000 });
  });
});
