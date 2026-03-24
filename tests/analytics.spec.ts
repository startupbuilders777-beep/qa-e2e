import { test, expect } from '@playwright/test';

test.describe('Analytics Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForURL('/dashboard', { timeout: 10000 });
    await page.goto('/analytics');
  });

  test('should display analytics dashboard', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /analytics/i })).toBeVisible();
    await expect(page.getByTestId('metrics-overview')).toBeVisible();
  });

  test('should display key metrics cards', async ({ page }) => {
    await expect(page.getByTestId('metric-card')).toHaveCount(4);
    await expect(page.getByText(/total spend/i)).toBeVisible();
    await expect(page.getByText(/impressions/i)).toBeVisible();
    await expect(page.getByText(/clicks/i)).toBeVisible();
    await expect(page.getByText(/conversions/i)).toBeVisible();
  });

  test('should render performance chart', async ({ page }) => {
    await expect(page.getByTestId('performance-chart')).toBeVisible();
    await expect(page.getByRole('img', { name: /chart/i })).toBeVisible();
  });

  test('should filter by date range', async ({ page }) => {
    const dateFilter = page.getByTestId('date-range-filter');
    await dateFilter.click();
    await page.getByRole('option', { name: /last 7 days/i }).click();
    
    // Chart should update
    await expect(page.getByTestId('performance-chart')).toBeVisible();
  });

  test('should filter by campaign', async ({ page }) => {
    const campaignFilter = page.getByTestId('campaign-filter');
    await campaignFilter.click();
    await page.getByRole('option', { name: /test campaign/i }).click();
    
    // Data should be filtered
    await expect(page.getByTestId('campaign-filter')).toHaveValue(/test-campaign/);
  });

  test('should display campaign performance table', async ({ page }) => {
    await expect(page.getByTestId('campaign-table')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /campaign/i })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /spend/i })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /impressions/i })).toBeVisible();
  });

  test('should export analytics data', async ({ page }) => {
    const exportButton = page.getByRole('button', { name: /export/i });
    await expect(exportButton).toBeVisible();
    
    // Set up download promise before clicking
    const downloadPromise = page.waitForEvent('download');
    await exportButton.click();
    
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/);
  });

  test('should show loading state while fetching data', async ({ page }) => {
    // Start from a clean page
    await page.goto('/analytics');
    
    // Loading skeleton should be visible initially
    await expect(page.getByTestId('analytics-skeleton')).toBeVisible();
    
    // After data loads, skeleton should disappear
    await expect(page.getByTestId('metrics-overview')).toBeVisible({ timeout: 15000 });
  });

  test('should handle empty state when no campaigns exist', async ({ page }) => {
    await page.goto('/analytics?campaigns=empty');
    
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByText(/no data available/i)).toBeVisible();
  });
});
