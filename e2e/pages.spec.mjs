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

test('How to play explains the biome match in full, then size', async ({ page }) => {
  await openScenario(page, 'page-how-to-play');
  const hints = page.locator('.page ul').first().locator('li');
  await expect(hints).toHaveText([/^Biome match.*the brighter the green\.$/, /^Size/]);
  await expect(page.locator('.page')).not.toContainText(/yellow|orange/i); // colors the game doesn't use
});

test('the help window keeps the match scale next to Biome match, then size', async ({ page }) => {
  await openScenario(page, 'help-window');
  await page.getByRole('button', { name: 'How to play' }).click();
  await expect(page.locator('.help-list li')).toHaveText([/Biome match\./, /the brighter the green\.$/, /Size\./]);
});

test('review lab shows only categories until one is clicked, and lists every scenario', async ({ page }) => {
  await page.goto('/biomedle/demo');
  const toggles = page.locator('.review-category__toggle');
  await expect(toggles.first()).toBeVisible(); // the lab loads after the page
  await expect(page.locator('.review-item')).toHaveCount(0);
  const lefts = await toggles.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(lefts).size).toBe(1); // one column
  for (const t of await toggles.all()) await t.click();
  expect(await page.locator('.review-item').count()).toBeGreaterThan(30);
  await toggles.first().click();
  await expect(toggles.first()).toHaveAttribute('aria-expanded', 'false');
});

test('review lab keeps a category open after Back from a scenario', async ({ page }) => {
  await page.goto('/biomedle/demo');
  await page.getByRole('button', { name: 'Appearance' }).click();
  await page.locator('.review-item', { hasText: 'High contrast' }).getByRole('button', { name: 'Open' }).click();
  await page.waitForURL((u) => !u.pathname.endsWith('/demo'));
  await page.goBack();
  await expect(page.locator('.review-item', { hasText: 'High contrast' })).toBeVisible();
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
