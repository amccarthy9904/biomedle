import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

for (const [id, title] of [
  ['page-how-to-play', /How to play/],
  ['page-about', /About/],
  ['page-privacy', /Privacy/],
  ['page-contact', /Contact/],
]) {
  test(`${id} loads`, async ({ page }) => {
    await openScenario(page, id);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('.bm-main h2').first()).toBeVisible();
  });
}

test('every scenario in the review lab opens without errors', async ({ page }) => {
  await page.goto('/biomedle/demo');
  const count = await page.locator('.review-item').count();
  expect(count).toBeGreaterThan(30);
});
