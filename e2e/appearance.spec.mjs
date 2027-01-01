import { test, expect } from '@playwright/test';
import { guess, openScenario, openSettings } from './helpers.mjs';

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

// Opaque colours of the result map, most common first, as [r, g, b] strings.
const mapColors = (page) => page.locator('.result__map img').evaluate(async (el) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = el.src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = 300;
  c.height = Math.round((300 * img.naturalHeight) / img.naturalWidth);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const n = {};
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 255) { const k = `${d[i]},${d[i + 1]},${d[i + 2]}`; n[k] = (n[k] || 0) + 1; }
  }
  return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k]) => k);
});

test('dark theme: lighter greens in the guess bars, original ones in the light theme', async ({ page }) => {
  await openScenario(page, 'dark-greens');
  const rainforest = page.locator('.composition span[title^="Tropical rainforests"]').first();
  await expect(rainforest).toHaveCSS('background-color', 'rgb(110, 129, 32)');
  await openSettings(page);
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(rainforest).toHaveCSS('background-color', 'rgb(48, 74, 0)');
});

test('dark theme: the map is repainted to match, and is the plain file in the light theme', async ({ page }) => {
  await openScenario(page, 'dark-greens-map');
  const img = page.locator('.result__map img');
  await expect(img).toHaveAttribute('src', /^blob:/);
  await expect(img).toBeVisible();
  const dark = await mapColors(page);
  expect(dark.slice(0, 3)).toEqual(expect.arrayContaining(['110,129,32', '0,160,131']));
  await openSettings(page);
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(img).not.toHaveAttribute('src', /^blob:/);
  await expect(img).toBeVisible();
});
