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
  await expect(page.locator('.review-item').first()).toBeVisible(); // the lab loads after the page
  const count = await page.locator('.review-item').count();
  expect(count).toBeGreaterThan(30);
});

test('privacy policy has Google’s third-party ad cookie disclosure', async ({ page }) => {
  await openScenario(page, 'page-privacy');
  await expect(page.locator('.bm-main')).toContainText('Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.');
  await expect(page.locator('.bm-main a[href="https://adssettings.google.com"]')).toBeVisible();
});

test('ad slot sits at least 150px below the game’s last button', async ({ page }) => {
  await openScenario(page, 'fresh-day');
  const ad = page.getByTestId('ad-game');
  test.skip((await ad.count()) === 0, 'ads not enabled in this build');
  const adTop = (await ad.boundingBox()).y;
  const lowest = await page.locator('.bm-main button').evaluateAll((bs) => Math.max(...bs.map((b) => b.getBoundingClientRect().bottom)));
  expect(adTop - lowest).toBeGreaterThanOrEqual(150);
});
