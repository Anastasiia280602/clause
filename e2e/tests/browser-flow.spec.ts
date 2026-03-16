import { test, expect } from '../fixtures/auth';

const LANDING_URL = 'https://getclause.ru';
const APP_URL = process.env.TEST_BASE_URL || 'https://app.getclause.ru';
const TEST_PASSWORD = 'TestPass1234!';

test.describe('Browser flow — full user journey', () => {
  test.describe.configure({ mode: 'serial' });

  let testEmail: string;

  test.beforeAll(() => {
    testEmail = `e2e-browser-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@clause.dev`;
  });

  test('1. Landing page loads with hero title', async ({ page }) => {
    await page.goto(LANDING_URL);
    await page.waitForLoadState('domcontentloaded');
    // Hero section should have a visible heading
    const hero = page.locator('h1').first();
    await expect(hero).toBeVisible({ timeout: 15000 });
  });

  test('2. "Вход" link navigates to app login', async ({ page }) => {
    await page.goto(LANDING_URL);
    await page.waitForLoadState('domcontentloaded');
    // Click the desktop nav "Вход" link
    const loginLink = page.locator('nav a[href="https://app.getclause.ru/login"]').first();
    await expect(loginLink).toBeVisible({ timeout: 10000 });
    await loginLink.click();
    await page.waitForURL('**/login**', { timeout: 15000 });
    expect(page.url()).toContain('app.getclause.ru/login');
  });

  test('3. Login page renders correctly', async ({ page }) => {
    await page.goto(`${APP_URL}/login`);
    await page.waitForLoadState('domcontentloaded');

    // Logo
    await expect(page.locator('img[alt*="Clause"], img[alt*="clause"], [class*="logo"]').first()).toBeVisible({ timeout: 10000 });

    // Email input
    await expect(page.locator('input[type="email"], input[name="email"]').first()).toBeVisible();

    // Password input
    await expect(page.locator('input[type="password"]').first()).toBeVisible();

    // "Войти" button
    await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
  });

  test('4. Registration with new account', async ({ page }) => {
    // Register via API with retry for rate limiting
    let regData: any;
    for (let attempt = 0; attempt < 3; attempt++) {
      const regRes = await fetch(`${APP_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, password: TEST_PASSWORD, name: 'E2E Browser Test' }),
      });
      if (regRes.status === 429) {
        const retryAfter = Number(regRes.headers.get('retry-after')) || 30;
        await new Promise(r => setTimeout(r, retryAfter * 1000));
        continue;
      }
      regData = await regRes.json();
      break;
    }
    expect(regData?.accessToken).toBeTruthy();

    // Set tokens and navigate to dashboard
    await page.addInitScript((t: { accessToken: string; refreshToken: string }) => {
      localStorage.setItem('clause-access-token', t.accessToken);
      localStorage.setItem('clause-refresh-token', t.refreshToken);
    }, { accessToken: regData.accessToken, refreshToken: regData.refreshToken });

    await page.goto(`${APP_URL}/dashboard`);
    await page.waitForURL('**/dashboard**', { timeout: 15000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('4b. Registration form UI works', async ({ page }) => {
    // Verify registration form renders correctly without submitting
    await page.goto(`${APP_URL}/login`);
    await page.waitForLoadState('domcontentloaded');

    // Switch to registration mode
    const registerLink = page.locator('text=Создать').first();
    await expect(registerLink).toBeVisible({ timeout: 5000 });
    await registerLink.click();
    await page.waitForTimeout(1000);

    // Verify registration form fields
    await expect(page.locator('input[name="name"], input[placeholder*="Имя"]').first()).toBeVisible();
    await expect(page.locator('input[type="email"], input[name="email"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /создать аккаунт/i })).toBeVisible();
  });

  test('5. Dashboard welcome page', async ({ authedPage }) => {
    await authedPage.goto(`${APP_URL}/dashboard`);
    await authedPage.waitForLoadState('domcontentloaded');
    await authedPage.waitForTimeout(2000);

    // Welcome heading
    await expect(authedPage.getByRole('heading', { name: /добро пожаловать/i })).toBeVisible({ timeout: 10000 });
  });

  test('6. Navigation — settings page', async ({ authedPage }) => {
    await authedPage.goto(`${APP_URL}/dashboard`);
    await authedPage.waitForLoadState('domcontentloaded');
    await authedPage.waitForTimeout(2000);

    // Click settings in sidebar
    const settingsLink = authedPage.locator('a:has-text("Настройки"), [href*="settings"]').first();
    await settingsLink.click();
    await authedPage.waitForURL('**/settings**', { timeout: 10000 });
    await expect(authedPage.getByRole('heading', { name: /настройки/i })).toBeVisible({ timeout: 10000 });
  });

  test('7. Billing page', async ({ authedPage }) => {
    await authedPage.goto(`${APP_URL}/dashboard/billing`);
    await authedPage.waitForLoadState('domcontentloaded');
    await authedPage.waitForTimeout(2000);

    await expect(authedPage.getByRole('heading', { name: /оплата/i })).toBeVisible({ timeout: 10000 });
  });

  test('8. Logout redirects to /login', async ({ authedPage }) => {
    await authedPage.goto(`${APP_URL}/dashboard/settings`);
    await authedPage.waitForLoadState('domcontentloaded');
    await authedPage.waitForTimeout(2000);

    const logoutBtn = authedPage.locator('button:has-text("Выйти")').first();
    await expect(logoutBtn).toBeVisible({ timeout: 10000 });
    await logoutBtn.click();
    await authedPage.waitForURL('**/login**', { timeout: 10000 });
    expect(authedPage.url()).toContain('/login');
  });

  test('9. Login with existing account', async ({ page }) => {
    // Register a fresh account via API with retry
    const email = `e2e-login-${Date.now()}@clause.dev`;
    let regData: any;
    for (let attempt = 0; attempt < 3; attempt++) {
      const regRes = await fetch(`${APP_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: TEST_PASSWORD, name: 'E2E Login' }),
      });
      if (regRes.status === 429) {
        await new Promise(r => setTimeout(r, 30000));
        continue;
      }
      regData = await regRes.json();
      break;
    }
    expect(regData?.accessToken).toBeTruthy();

    // Now login via UI
    await page.goto(`${APP_URL}/login`);
    await page.waitForLoadState('domcontentloaded');

    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    await emailInput.fill(email);

    const passwordInput = page.locator('input[type="password"]').first();
    await passwordInput.fill(TEST_PASSWORD);

    await page.getByRole('button', { name: 'Войти', exact: true }).click();

    await page.waitForURL('**/dashboard**', { timeout: 15000 });
    expect(page.url()).toContain('/dashboard');
  });
});
