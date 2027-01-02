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

test('colourblind mode: lighter colours in the dark theme, the earlier ones in the light theme', async ({ page }) => {
  await openScenario(page, 'colourblind-dark');
  const conifer = page.locator('.composition span[title^="Temperate conifer forests"]').first();
  await expect(conifer).toHaveCSS('background-color', 'rgb(115, 117, 147)');
  await openSettings(page);
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(conifer).toHaveCSS('background-color', 'rgb(0, 68, 136)');
});

test('colourblind mode: the map is repainted in the colours of the theme', async ({ page }) => {
  await openScenario(page, 'colourblind-dark-map');
  const img = page.locator('.result__map img');
  await expect(img).toBeVisible();
  expect((await mapColors(page)).slice(0, 2).sort()).toEqual(['115,117,147', '45,121,202']);
  await openSettings(page);
  await page.getByRole('radio', { name: 'Light' }).click();
  // The dark map's blob address is revoked just before the new one replaces it, so reading it can fail: try again.
  await expect(async () => {
    expect((await mapColors(page)).slice(0, 2).sort()).toEqual(['0,114,178', '0,68,136']);
  }).toPass({ timeout: 10000 });
});

const CONTROLS = '.btn:not(.btn--primary), .icon-btn, .combobox input, .segmented, .switch:not(.is-on), .accent-original, .result__biome--chip a';

/** Each control's outline: lowest contrast against the page, card and won-card colours, and whether it is the plain --border. */
const outlines = (page) => page.evaluate((controls) => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const lum = (colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const probe = document.querySelector('.bm').appendChild(document.createElement('i'));
  const themeColour = (name) => {
    probe.style.color = `var(${name})`;
    return getComputedStyle(probe).color;
  };
  const backs = ['--bg', '--surface', '--won-bg'].map((v) => lum(themeColour(v)));
  const border = themeColour('--border');
  probe.remove();
  return [...document.querySelectorAll(controls)].map((el) => {
    const colour = getComputedStyle(el).borderTopColor;
    const l = lum(colour);
    return {
      name: `${el.className || el.tagName} ${el.textContent.trim().slice(0, 20)}`,
      contrast: Math.min(...backs.map((b) => (Math.max(l, b) + 0.05) / (Math.min(l, b) + 0.05))),
      plain: colour === border,
    };
  });
}, CONTROLS);

test('dark theme: outlines of controls are 3:1 or more, normal and hard mode', async ({ page }) => {
  await openScenario(page, 'control-outlines');
  await expect(page.locator('.result__biome--chip a')).toBeVisible();
  await page.addStyleTag({ content: '* { transition: none !important; }' });
  const low = async () => (await outlines(page)).filter((o) => o.contrast < 3);
  await openSettings(page);
  expect((await outlines(page)).length).toBeGreaterThan(8);
  expect(await low()).toEqual([]);
  await page.locator('#setting-hard').click();
  await expect(page.locator('.accent-original')).toBeVisible();
  await expect(page.getByRole('combobox')).toBeAttached();
  expect(await low()).toEqual([]);
});

test('outlines of controls keep the theme colour in the light theme and high contrast', async ({ page }) => {
  await openScenario(page, 'control-outlines');
  await expect(page.locator('.result__biome--chip a')).toBeVisible();
  await page.addStyleTag({ content: '* { transition: none !important; }' });
  await openSettings(page);
  const changed = async () => (await outlines(page)).filter((o) => !o.plain);
  await page.locator('#setting-contrast').click();
  expect(await changed()).toEqual([]);
  await page.getByRole('radio', { name: 'Light', exact: true }).click();
  expect(await changed()).toEqual([]);
  await page.locator('#setting-contrast').click();
  expect(await changed()).toEqual([]);
});
