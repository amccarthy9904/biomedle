import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

test('archive list shows won, lost and in-progress puzzles', async ({ page }) => {
  await openScenario(page, 'archive-list');
  await expect(page.locator('.archive-status--won')).toHaveCount(1);
  await expect(page.locator('.archive-status--lost')).toHaveCount(1);
  await expect(page.locator('.archive-status--playing')).toHaveCount(1);
});

test('archive game shows the archive bar', async ({ page }) => {
  await openScenario(page, 'archive-game');
  await expect(page.locator('.archive-bar')).toBeVisible();
});

for (const [id, text] of [
  ['date-invalid', /isn’t valid/],
  ['date-future', /isn’t available yet/],
  ['date-too-early', /no puzzle that early/],
]) {
  test(`notice for ${id}`, async ({ page }) => {
    await openScenario(page, id);
    await expect(page.locator('.notice')).toHaveText(text);
    await expect(page.locator('.archive-bar')).toHaveCount(0);
  });
}

test('old /game links redirect and keep the date', async ({ page }) => {
  await openScenario(page, 'legacy-link');
  await expect(page).toHaveURL(/\/biomedle\?date=\d{4}-\d{2}-\d{2}/);
  await expect(page.locator('.archive-bar')).toBeVisible();
});
