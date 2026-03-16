import { test, expect } from '../fixtures/auth';
import { setupOfficeMock } from '../fixtures/office-mock';

test.describe('Add-in flow', () => {
  test('with Office mock, unauthenticated → login', async ({ page }) => {
    await setupOfficeMock(page);
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
  });

  // These tests require a real Office.js runtime (Word.run must succeed).
  // The CDN Office.js loads but onReady never resolves with host outside Word,
  // and mocking Word.run in the browser is not feasible without a full shim.
  test.skip('after login with Office mock → chat', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    const composer = authedPage.locator('textarea').first();
    await expect(composer).toBeVisible({ timeout: 10000 });
  });

  test.skip('no InstallGuide in add-in', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    const welcomeText = authedPage.getByText('Добро пожаловать в Clause');
    await expect(welcomeText).not.toBeVisible();
  });

  test.skip('chat composer is enabled', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    const composer = authedPage.locator('textarea').first();
    await expect(composer).toBeVisible({ timeout: 10000 });
    const disabled = await composer.getAttribute('disabled');
    expect(disabled).toBeNull();
  });

  test.skip('can type in composer', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    const composer = authedPage.locator('textarea').first();
    await expect(composer).toBeVisible({ timeout: 10000 });
    await composer.fill('Проверь договор на риски');
    const value = await composer.inputValue();
    expect(value).toBe('Проверь договор на риски');
  });
});
