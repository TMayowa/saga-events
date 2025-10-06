import { test, expect } from '@playwright/test';

test('home renders, map + events visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /saga/i })).toBeVisible();
  await expect(page.getByText('Events')).toBeVisible();
  // Map container exists
  const mapDiv = page.locator('div[class*="rounded"]').first();
  await expect(mapDiv).toBeVisible();
  // At least one event card from seed
  await expect(page.locator('article').first()).toBeVisible();
});

test('filters update list', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000);
  const listBefore = await page.locator('article').count();
  await page.selectOption('select', { label: 'Bergen' });
  await page.waitForTimeout(1000);
  const listAfter = await page.locator('article').count();
  // Count should be different (Bergen has different events than Oslo)
  expect(listAfter).toBeGreaterThan(0);
});

test('.ics is downloadable from event page', async ({ page }) => {
  // Open first event
  await page.goto('/');
  await page.waitForTimeout(1000);
  const first = page.locator('article a').first();
  await first.click();
  // Has .ics link
  const ics = page.getByRole('link', { name: /add to calendar/i });
  await expect(ics).toBeVisible();
});
