import { test, expect } from '../fixtures/auth';

test.describe('Browser flow', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('https://getclause.ru');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Не пропустите', { exact: false })).toBeVisible();
  });

  test('"Вход" link navigates to app', async ({ page }) => {
    await page.goto('https://getclause.ru');
    await page.waitForLoadState('networkidle');
    const link = page.locator('a[href*="app.getclause.ru"]').first();
    await expect(link).toBeVisible();
  });

  test('login page renders', async ({ page }) => {
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    // Logo
    await expect(page.locator('img[alt*="Clause"], img[alt*="clause"], .logo').first()).toBeVisible();
    // Email & password inputs
    await expect(page.locator('input[type="email"], input[name="email"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    // Submit button
    await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
    // Back link
    const backLink = page.locator('a[href="https://getclause.ru"]');
    await expect(backLink).toBeVisible();
  });

  test('"← На главную" link points to getclause.ru', async ({ page }) => {
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    const backLink = page.locator('a[href="https://getclause.ru"]');
    await expect(backLink).toBeVisible();
    const href = await backLink.getAttribute('href');
    expect(href).toBe('https://getclause.ru');
  });

  test('unauthenticated redirect shows login', async ({ page }) => {
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
  });

  test('after login → InstallGuide', async ({ authedPage }) => {
    await authedPage.goto('https://app.getclause.ru/');
    // Wait for app to load and detect no Office
    await expect(authedPage.getByText('Добро пожаловать в Clause')).toBeVisible({ timeout: 15000 });
    // 3 steps visible
    const steps = authedPage.locator('[class*="step"], li, .install-step');
    const stepCount = await steps.count();
    expect(stepCount).toBeGreaterThanOrEqual(3);
    // AppSource link
    await expect(authedPage.getByText('Открыть AppSource')).toBeVisible();
  });

  test('browser (no Office) shows header with menu and InstallGuide', async ({ authedPage }) => {
    await authedPage.goto('https://app.getclause.ru/');
    await expect(authedPage.getByText('Добро пожаловать в Clause')).toBeVisible({ timeout: 15000 });
    // ChatHeader is present with menu button
    const menuBtn = authedPage.locator('button[aria-label="Меню"]');
    await expect(menuBtn).toBeVisible();
    // No composer in InstallGuide view
    const composer = authedPage.locator('textarea').first();
    await expect(composer).not.toBeVisible();
  });
});
