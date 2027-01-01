import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

for (const [id, path] of [['not-found', '/does-not-exist'], ['not-found-biome', '/biomes/foo']]) {
  test(`${id}: says so, and links to the game`, async ({ page }) => {
    await openScenario(page, id);
    await expect(page).toHaveTitle('Page not found | Biomedle');
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await page.locator('.page a', { hasText: 'Play today’s puzzle' }).click();
    await expect(page).toHaveURL(/\/biomedle$/);
    await expect(page.getByRole('combobox')).toBeVisible();
  });
}

test('Amplify’s own address moves to the main one, keeping the page and date', async ({ page, baseURL }) => {
  await openScenario(page, 'old-address');
  await page.waitForURL((u) => u.origin === baseURL);
  expect(page.url()).toMatch(/\/biomedle\?date=\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByRole('combobox')).toBeVisible();
});

test('the content security policy blocks plugins and a foreign base address', async ({ page, baseURL }) => {
  await page.goto('/biomedle/demo?scenario=csp');
  await expect(page.getByTestId('csp-base-uri')).toHaveText('blocked');
  await expect(page.getByTestId('csp-object-src')).toHaveText('blocked');
  await expect(page.getByTestId('csp-base')).toContainText(baseURL);
});

test('About credits RESOLVE and ESA WorldCover with their licence', async ({ page }) => {
  await openScenario(page, 'page-about');
  const about = page.locator('.page');
  await expect(about).toContainText('ESA WorldCover project');
  await expect(about.locator('a[href="https://creativecommons.org/licenses/by/4.0/"]')).toHaveCount(3);
  await expect(about).not.toContainText('We made one correction');
});
