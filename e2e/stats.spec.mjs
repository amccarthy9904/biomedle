import { test, expect } from '@playwright/test';
import { openScenario, openStats } from './helpers.mjs';

const tiles = (page) => page.locator('.stat-tile strong').allInnerTexts();

test('statistics for a player with history', async ({ page }) => {
  await openScenario(page, 'stats-history');
  await openStats(page);
  expect(await tiles(page)).toEqual(['40', '85', '5', '12']);
  await expect(page.locator('.dist li')).toHaveCount(10);
});

test('a missed day resets the streak but keeps the best', async ({ page }) => {
  await openScenario(page, 'streak-broken');
  await openStats(page);
  expect(await tiles(page)).toEqual(['9', '100', '0', '9']);
});
