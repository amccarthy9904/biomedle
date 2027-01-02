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

/** Contrast of the statistics bars, as the browser paints them. */
const barContrast = (page) => page.evaluate(() => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const lum = (colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const css = (sel) => getComputedStyle(document.querySelector(sel));
  const bar = css('.dist__bar:not(.is-latest)');
  const latest = css('.dist__bar.is-latest');
  const dialog = css('.modal').backgroundColor;
  const track = css('.ach__bar');
  return {
    bar: contrast(bar.backgroundColor, dialog),
    barText: contrast(bar.color, bar.backgroundColor),
    latest: contrast(latest.backgroundColor, dialog),
    latestText: contrast(latest.color, latest.backgroundColor),
    trackEdge: contrast(track.boxShadow.match(/^(rgba?|color|oklab)\([^)]*\)/)[0], css('.ach').backgroundColor),
    trackFill: contrast(css('.ach__bar span').backgroundColor, track.backgroundColor),
  };
});

for (const [name, settings] of Object.entries({
  dark: {},
  light: { theme: 'light' },
  'hard mode': { hardMode: true },
  'hard mode, darkest accent': { hardMode: true, hardAccent: 'temperateBroadleaf' },
  'hard mode, light': { hardMode: true, theme: 'light' },
  'high contrast': { highContrast: true },
  'high contrast, light': { highContrast: true, theme: 'light' },
  'high contrast, hard mode': { highContrast: true, hardMode: true },
  'high contrast, hard mode, light': { highContrast: true, hardMode: true, theme: 'light' },
})) {
  test(`statistics bars stand out: ${name}`, async ({ page }) => {
    await openScenario(page, 'stats-bars');
    await page.evaluate((s) => localStorage.setItem('biomedle:v2:settings', JSON.stringify(s)), settings);
    await page.reload();
    await expect(page.locator('.result--won')).toBeVisible();
    await openStats(page);
    const c = await barContrast(page);
    const need = { bar: 3, barText: 4.5, latest: 3, latestText: 4.5, trackEdge: 3, trackFill: 3 };
    expect(Object.entries(c).filter(([k, v]) => v < need[k]).map(([k, v]) => `${k} ${v.toFixed(2)}`)).toEqual([]);
  });
}
