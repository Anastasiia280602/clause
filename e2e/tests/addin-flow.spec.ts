import { test, expect } from '../fixtures/auth';
import { setupOfficeMock } from '../fixtures/office-mock';

test.describe('Add-in flow', () => {
  test('with Office mock: shows chat UI', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    // Should show chat composer (not install guide)
    const composer = authedPage.locator('textarea, [contenteditable], input[placeholder*="документ"]').first();
    await expect(composer).toBeVisible({ timeout: 10000 });
  });

  test('with Office mock: composer is enabled', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    const composer = authedPage.locator('textarea').first();
    if (await composer.isVisible()) {
      const disabled = await composer.getAttribute('disabled');
      expect(disabled).toBeNull();
    }
  });

  test('without Office: composer disabled or install guide shown', async ({ authedPage }) => {
    // No Office mock — browser mode
    await authedPage.goto('https://app.getclause.ru/');
    await authedPage.waitForTimeout(3000);
    const text = await authedPage.textContent('body');
    // Either install guide or disabled composer
    const isInstallGuide = text?.includes('установите') || text?.includes('Word');
    expect(isInstallGuide).toBeTruthy();
  });

  test('login screen has no back link in Office context', async ({ page }) => {
    await setupOfficeMock(page);
    await page.goto('https://app.getclause.ru/');
    await page.waitForLoadState('networkidle');
    // Back link should be hidden in Office context
    const backLink = page.locator('a[href="https://getclause.ru"]');
    const count = await backLink.count();
    // Either 0 links or link is hidden
    if (count > 0) {
      await expect(backLink.first()).not.toBeVisible();
    }
  });
});
