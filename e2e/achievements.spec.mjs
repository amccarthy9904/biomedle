import { test, expect } from '@playwright/test';
import { answers, collectToasts, guess, openScenario, openStats } from './helpers.mjs';

test('new player: short list and a first-win popup', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'ach-new');
  await openStats(page);
  await expect(page.locator('.ach')).toHaveCount(5); // hard ladder hidden until hard mode is on
  await page.keyboard.press('Escape');
  await guess(page, a.answer);
  expect(await collectToasts(page, 5000)).toContain('First win');
});

test('big win: several popups in a row', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'ach-big-win');
  await guess(page, a.answer);
  const seen = await collectToasts(page, 18000);
  expect(seen).toEqual(expect.arrayContaining(['10 wins', '7-day streak', '100 countries guessed']));
  expect(seen.some((t) => t.startsWith('All of '))).toBe(true);
});

test('every continent, then continent rows appear', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'ach-continents');
  await guess(page, a.answer);
  await expect(page.locator('.toast__title', { hasText: 'Every continent' })).toBeVisible({ timeout: 15000 });
  await openStats(page);
  await expect(page.locator('.ach', { hasText: 'All of ' })).toHaveCount(6);
});

test('first hard mode win', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'ach-hard-first');
  await guess(page, a.hardAnswer);
  expect(await collectToasts(page, 8000)).toContain('Hard mode win');
});

test('veteran: earned tiers listed, next goals shown', async ({ page }) => {
  await openScenario(page, 'ach-veteran');
  await openStats(page);
  await expect(page.locator('.ach', { hasText: '1,000 wins' })).toContainText('120/1,000');
  await expect(page.locator('.ach', { hasText: 'All of Oceania' })).toContainText('Done');
});

test('existing player: progress carried over without popups', async ({ page }) => {
  await openScenario(page, 'ach-migrate');
  expect(await collectToasts(page, 2000)).toEqual([]);
  await openStats(page);
  await expect(page.locator('.ach', { hasText: '100 wins' })).toContainText('25/100');
  await expect(page.locator('.ach', { hasText: '30-day streak' })).toContainText('Earned: 7-day streak');
});
