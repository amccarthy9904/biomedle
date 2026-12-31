import { test, expect } from '@playwright/test';
import { guess, openScenario } from './helpers.mjs';

const attr = (page, name) => page.evaluate((n) => document.documentElement.dataset[n], name);

test('light theme', async ({ page }) => {
  await openScenario(page, 'light');
  expect(await attr(page, 'theme')).toBe('light');
});

test('colourblind mode', async ({ page }) => {
  await openScenario(page, 'colourblind');
  expect(await attr(page, 'cb')).toBe('on');
  await expect(page.locator('.result__map img')).toBeVisible();
});

test('high contrast', async ({ page }) => {
  await openScenario(page, 'high-contrast');
  expect(await attr(page, 'contrast')).toBe('high');
});

test('quick mode skips the guess animation', async ({ page }) => {
  await openScenario(page, 'quick-mode');
  await guess(page, 'Mongolia');
  await expect(page.locator('.guess-row')).toHaveCount(2);
  await expect(page.locator('.modal--sand')).toHaveCount(0);
});
