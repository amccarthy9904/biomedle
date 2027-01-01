import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

// Playwright tabs are always visible, so returning to the tab is simulated with the event alone.
const returnToTab = (page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const mark = (page) => page.evaluate(() => { window.sameLoad = true; });
const sameLoad = (page) => page.evaluate(() => window.sameLoad === true);
const isVersion = (r) => r.url().endsWith('/version.json');

test('returning to an old tab reloads it once and keeps the guesses', async ({ page }) => {
  await openScenario(page, 'new-version');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await mark(page);
  const reloaded = page.waitForEvent('load');
  await returnToTab(page);
  await reloaded;
  await expect(page.locator('.guess-row')).toHaveCount(3);
  expect(await sameLoad(page)).toBe(false);
  // Still "old" after the reload, as during a deploy: no loop.
  await mark(page);
  const checked = page.waitForResponse(isVersion);
  await returnToTab(page);
  await checked;
  await page.waitForTimeout(500);
  expect(await sameLoad(page)).toBe(true);
});

test('a half-typed guess is not lost to a reload', async ({ page }) => {
  await openScenario(page, 'new-version');
  await expect(page.getByRole('combobox')).toBeEnabled();
  await page.getByRole('combobox').fill('Hun');
  const checked = page.waitForResponse(isVersion);
  await returnToTab(page);
  await checked;
  await page.waitForTimeout(500);
  await expect(page.getByRole('combobox')).toHaveValue('Hun');
});

test('a tab on the live version is left alone', async ({ page }) => {
  await openScenario(page, 'mid-game');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await mark(page);
  const checked = page.waitForResponse(isVersion);
  await returnToTab(page);
  await checked;
  await page.waitForTimeout(500);
  expect(await sameLoad(page)).toBe(true);
});

test('a new day checks for a newer version', async ({ page }) => {
  await page.clock.install();
  await openScenario(page, 'new-version');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await mark(page);
  const reloaded = page.waitForEvent('load');
  await page.clock.fastForward('24:00:00');
  await reloaded;
  await expect(page.getByTestId('carried')).toBeVisible(); // the unfinished game survives midnight and the reload
  await expect(page.locator('.guess-row')).toHaveCount(3);
  expect(await sameLoad(page)).toBe(false);
});

test('a map that fails once loads on the second try', async ({ page }) => {
  await openScenario(page, 'map-retry');
  await expect(page.locator('.result__map img')).toBeVisible();
});

test('a map that keeps failing shows the message', async ({ page }) => {
  await openScenario(page, 'map-unavailable');
  await expect(page.locator('.result__map-placeholder')).toHaveText('Loading map…');
  await expect(page.locator('.result__map-placeholder')).toHaveText('Map unavailable right now');
});

test('a map that keeps failing in an old tab reloads the page', async ({ page }) => {
  let broken = true; // the old version's map file is gone; the new version finds its map
  await page.route('**/__img/**', (r) => (broken ? r.fulfill({ status: 403 }) : r.continue()));
  await page.route('**/version.json', (r) => { broken = false; return r.fulfill({ json: { version: 'newer' } }); });
  await openScenario(page, 'lost-today');
  await expect(page.locator('.result__map-placeholder')).toHaveText('Loading map…');
  await expect(page.locator('.result__map img')).toBeVisible();
  expect(broken).toBe(false);
});
