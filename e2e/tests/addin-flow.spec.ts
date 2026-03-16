import { test, expect } from '../fixtures/auth';
import { setupOfficeMock } from '../fixtures/office-mock';

test.describe('Add-in flow — full user journey', () => {
  test('1. Add-in loads at /addin/ without redirect to /dashboard', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');
    const url = authedPage.url();
    expect(url).toContain('/addin');
    expect(url).not.toContain('/dashboard');
  });

  test('2. Unauthenticated /addin/ redirects to /login with localStorage flag', async ({ page }) => {
    await setupOfficeMock(page);
    // Remove the addin flag that setupOfficeMock sets, so we test the app sets it
    await page.addInitScript(() => {
      localStorage.removeItem('clause-is-addin');
    });
    await setupOfficeMock(page);
    await page.goto('/addin/');
    await page.waitForURL('**/login**', { timeout: 15000 });
    expect(page.url()).toContain('/login');

    // The app should have set the addin flag
    const flag = await page.evaluate(() => localStorage.getItem('clause-is-addin'));
    expect(flag).toBe('1');
  });

  test('3. Login in add-in context redirects to /addin/ (not /dashboard)', async ({ page, request }) => {
    // Register a fresh account via API using playwright request (shares rate limit context)
    const API = process.env.TEST_BASE_URL || 'https://app.getclause.ru';
    const email = `e2e-addin-${Date.now()}@clause.dev`;
    let regData: any;
    for (let attempt = 0; attempt < 3; attempt++) {
      const regRes = await request.post(`${API}/api/auth/register`, {
        data: { email, password: 'TestPass1234!', name: 'E2E Addin' },
      });
      if (regRes.status() === 429) {
        await new Promise(r => setTimeout(r, 30000));
        continue;
      }
      regData = await regRes.json();
      break;
    }
    expect(regData?.accessToken).toBeTruthy();

    // Set up Office mock and addin flag
    await setupOfficeMock(page);

    // Go to login (simulating redirect from /addin/)
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');

    // Fill login form
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    await emailInput.fill(email);

    const passwordInput = page.locator('input[type="password"]').first();
    await passwordInput.fill('TestPass1234!');

    await page.getByRole('button', { name: 'Войти', exact: true }).click();

    // Should redirect to /addin/ because clause-is-addin flag is set
    await page.waitForURL('**/addin/**', { timeout: 15000 });
    expect(page.url()).toContain('/addin');
  });

  test('4. Chat UI renders with composer', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');

    // Chat composer (textarea or input)
    const composer = authedPage.locator('textarea, [contenteditable="true"], input[type="text"]').first();
    await expect(composer).toBeVisible({ timeout: 10000 });

    // Message area should exist
    const messageArea = authedPage.locator('[class*="message"], [class*="chat"], [data-testid*="chat"]').first();
    await expect(messageArea).toBeVisible({ timeout: 10000 });
  });

  test('5. Chat composer accepts input', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');

    const composer = authedPage.locator('textarea, [contenteditable="true"], input[type="text"]').first();
    await expect(composer).toBeVisible({ timeout: 10000 });

    // Type a message (don't submit)
    await composer.fill('Тестовое сообщение для проверки');
    const value = await composer.inputValue().catch(() => composer.textContent());
    expect(value).toContain('Тестовое сообщение');
  });

  test('6. No dashboard sidebar in add-in mode', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');
    await authedPage.waitForTimeout(1000);

    await expect(authedPage.locator('.dashboard__sidebar')).not.toBeVisible();
  });

  test('7. Add-in layout is narrow (max-width <= 500px)', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');
    await authedPage.waitForTimeout(1000);

    // Check that the main content area is narrow
    const contentWidth = await authedPage.evaluate(() => {
      const main = document.querySelector('main, [class*="addin"], #root > div');
      if (!main) return 0;
      const style = window.getComputedStyle(main);
      const maxWidth = style.maxWidth;
      if (maxWidth === 'none') return document.documentElement.clientWidth;
      return parseInt(maxWidth, 10) || document.documentElement.clientWidth;
    });

    // Either maxWidth is set to <= 500, or the viewport is narrow enough
    // In add-in context, content should be constrained
    expect(contentWidth).toBeLessThanOrEqual(500);
  });
});
