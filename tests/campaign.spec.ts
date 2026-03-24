import { test, expect } from '@playwright/test';

test.describe('Campaign Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login and navigate to campaigns
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForURL('/dashboard', { timeout: 10000 });
    await page.goto('/campaigns');
  });

  test('should display campaigns list page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /campaigns/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /new campaign/i })).toBeVisible();
  });

  test('should navigate to campaign creation form', async ({ page }) => {
    await page.getByRole('link', { name: /new campaign/i }).click();
    await expect(page).toHaveURL(/campaigns\/new/);
    await expect(page.getByRole('heading', { name: /create campaign/i })).toBeVisible();
  });

  test('should create a new campaign with valid data', async ({ page }) => {
    await page.goto('/campaigns/new');
    
    // Fill campaign details
    await page.getByLabel(/campaign name/i).fill('Test Campaign');
    await page.getByLabel(/subreddit/i).fill('test');
    await page.getByLabel(/budget/i).fill('100');
    
    // Submit form
    await page.getByRole('button', { name: /create campaign/i }).click();
    
    // Should redirect to campaign detail page
    await page.waitForURL(/campaigns\/[a-z0-9]+/, { timeout: 10000 });
    await expect(page.getByText(/test campaign/i)).toBeVisible();
  });

  test('should validate required fields on campaign form', async ({ page }) => {
    await page.goto('/campaigns/new');
    
    await page.getByRole('button', { name: /create campaign/i }).click();
    
    await expect(page.getByText(/campaign name is required/i)).toBeVisible();
    await expect(page.getByText(/subreddit is required/i)).toBeVisible();
    await expect(page.getByText(/budget is required/i)).toBeVisible();
  });

  test('should display campaign details', async ({ page }) => {
    // Navigate to first campaign
    await page.goto('/campaigns');
    const firstCampaign = page.getByTestId('campaign-card').first();
    await firstCampaign.click();
    
    await expect(page.getByTestId('campaign-stats')).toBeVisible();
    await expect(page.getByTestId('campaign-actions')).toBeVisible();
  });

  test('should pause and resume campaign', async ({ page }) => {
    await page.goto('/campaigns/test-campaign-id');
    
    const pauseButton = page.getByRole('button', { name: /pause/i });
    if (await pauseButton.isVisible()) {
      await pauseButton.click();
      await expect(page.getByRole('button', { name: /resume/i })).toBeVisible();
    }
  });

  test('should handle loading states', async ({ page }) => {
    await page.goto('/campaigns');
    
    // Loading skeleton should appear
    await expect(page.getByTestId('campaign-skeleton')).toBeVisible();
    
    // After loading, actual content should appear
    await expect(page.getByTestId('campaign-list')).toBeVisible({ timeout: 10000 });
  });
});
