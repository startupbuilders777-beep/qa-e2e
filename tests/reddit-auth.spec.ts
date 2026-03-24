import { test, expect } from '@playwright/test';

test.describe('Reddit OAuth', () => {
  test('should display Reddit OAuth button on login page', async ({ page }) => {
    await page.goto('/login');
    const redditButton = page.getByRole('button', { name: /continue with reddit/i });
    await expect(redditButton).toBeVisible();
  });

  test('should redirect to Reddit authorization page', async ({ page }) => {
    await page.goto('/login');
    
    // Intercept the Reddit OAuth redirect
    const popup = page.waitForEvent('popup') || page.waitForEvent('dialog');
    
    await page.getByRole('button', { name: /continue with reddit/i }).click();
    
    // Check that we're redirected to Reddit OAuth
    await expect(page).toHaveURL(/oauth2\/authorize/);
  });

  test('should handle OAuth callback with valid code', async ({ page }) => {
    // Simulate the OAuth callback with a mock auth code
    await page.goto('/api/auth/callback/reddit?code=test_code_123');
    
    // Should redirect to dashboard after successful OAuth
    await page.waitForURL('/dashboard', { timeout: 15000 });
    await expect(page).toHaveURL(/dashboard/);
  });

  test('should handle OAuth error gracefully', async ({ page }) => {
    await page.goto('/api/auth/callback/reddit?error=access_denied');
    
    // Should show error message
    await expect(page.getByText(/reddit authorization failed/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /try again/i })).toBeVisible();
  });

  test('should display Reddit account status when connected', async ({ page }) => {
    await page.goto('/settings');
    
    const redditSection = page.getByTestId('reddit-connection');
    await expect(redditSection).toBeVisible();
    await expect(redditSection.getByText(/connected/i)).toBeVisible();
  });

  test('should allow disconnecting Reddit account', async ({ page }) => {
    await page.goto('/settings');
    
    const disconnectButton = page.getByRole('button', { name: /disconnect reddit/i });
    await expect(disconnectButton).toBeVisible();
    
    await disconnectButton.click();
    await page.getByRole('button', { name: /confirm/i }).click();
    
    // Should show connect button instead
    await expect(page.getByRole('button', { name: /connect reddit/i })).toBeVisible();
  });
});
