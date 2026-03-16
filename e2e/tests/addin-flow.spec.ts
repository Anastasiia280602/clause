import { test, expect } from '../fixtures/auth';
import { setupOfficeMock } from '../fixtures/office-mock';

test.describe('Add-in flow', () => {
  test('addin route loads chat', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');
    // Should show chat UI, not dashboard
    const url = authedPage.url();
    expect(url).toContain('/addin');
    // Chat composer should be visible
    await expect(authedPage.locator('textarea, [contenteditable], input[type="text"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('addin does NOT show dashboard', async ({ authedPage }) => {
    await setupOfficeMock(authedPage);
    await authedPage.goto('/addin/');
    await authedPage.waitForLoadState('networkidle');
    // Should NOT have dashboard sidebar
    await expect(authedPage.locator('.dashboard__sidebar')).not.toBeVisible();
  });

  test('unauthenticated addin → login → back to addin', async ({ page }) => {
    await setupOfficeMock(page);
    // Navigate to addin without auth
    await page.goto('/addin/');
    // Should redirect to login
    await page.waitForURL('**/login**');
    await expect(page).toHaveURL(/\/login/);
    // Login flag should be set
    const flag = await page.evaluate(() => localStorage.getItem('clause-is-addin'));
    expect(flag).toBe('1');
  });
});
