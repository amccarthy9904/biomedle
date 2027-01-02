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

test('the map is repainted to match the chart in both themes', async ({ page }) => {
  await openScenario(page, 'dark-greens-map');
  const img = page.locator('.result__map img');
  await expect(img).toHaveAttribute('src', /^blob:/);
  await expect(img).toBeVisible();
  const dark = await mapColors(page);
  expect(dark.slice(0, 3)).toEqual(expect.arrayContaining(['110,129,32', '0,160,131']));
  await openSettings(page);
  await page.getByRole('radio', { name: 'Light' }).click();
  // The dark map's blob address is revoked just before the new one replaces it, so reading it can fail: try again.
  await expect(async () => {
    expect((await mapColors(page)).slice(0, 3)).toEqual(expect.arrayContaining(['48,74,0', '6,115,92']));
  }).toPass({ timeout: 10000 });
});

test('a map whose colours do not change is the plain file', async ({ page }) => {
  await openScenario(page, 'pale-map');
  const img = page.locator('.result__map img');
  await expect(img).toBeVisible();
  await expect(img).not.toHaveAttribute('src', /^blob:/);
  await expect(img).toHaveCSS('filter', /drop-shadow/);
});

test('colourblind mode: the same colours in both themes, also on the main biome link', async ({ page }) => {
  await openScenario(page, 'colourblind-dark');
  const conifer = page.locator('.composition span[title^="Temperate conifer forests"]').first();
  await expect(conifer).toHaveCSS('background-color', 'rgb(115, 117, 147)');
  await openSettings(page);
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(conifer).toHaveCSS('background-color', 'rgb(115, 117, 147)');
  await openScenario(page, 'colourblind-dark-map');
  await expect(page.locator('.result__biome .biome-page__swatch')).toHaveCSS('background-color',
    await page.locator('.biome-legend .swatch').first().evaluate((el) => getComputedStyle(el).backgroundColor));
});

test('colourblind mode: the map is repainted in the same colours', async ({ page }) => {
  await openScenario(page, 'colourblind-dark-map');
  await expect(page.locator('.result__map img')).toBeVisible();
  expect((await mapColors(page)).slice(0, 2).sort()).toEqual(['115,117,147', '45,121,202']);
});

// Contrast of what is drawn on the game page: [what, contrast, needed].
const LOOKS = {
  dark: {},
  light: { theme: 'light' },
  'high contrast': { highContrast: true },
  'high contrast, light': { highContrast: true, theme: 'light' },
  'hard mode': { hardMode: true },
  'hard mode, light': { hardMode: true, theme: 'light' },
  'hard mode, high contrast': { hardMode: true, highContrast: true },
  'hard mode, high contrast, light': { hardMode: true, highContrast: true, theme: 'light' },
  'colourblind, light': { colorblind: true, theme: 'light' },
};
for (const [name, settings] of Object.entries(LOOKS)) {
  test(`guess markers, biome colours and text stand out: ${name}`, async ({ page }) => {
    await openScenario(page, 'guess-markers');
    await page.evaluate((s) => localStorage.setItem('biomedle:v2:settings', JSON.stringify(s)), settings);
    await page.reload();
    await expect(page.locator('.guess-row .composition')).toHaveCount(3);
    await page.addStyleTag({ content: '* { transition: none !important; animation: none !important; }' });
    const found = await page.evaluate(() => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const px = (colour) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = colour;
        ctx.fillRect(0, 0, 1, 1);
        return [...ctx.getImageData(0, 0, 1, 1).data];
      };
      const lum = (colour) => {
        const [r, g, b] = px(colour).slice(0, 3).map((v) => v / 255)
          .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
      const css = (el) => getComputedStyle(el);
      const back = (el) => (px(css(el).backgroundColor)[3] === 255 ? css(el).backgroundColor : back(el.parentElement));
      // The colour or its outline, whichever shows better.
      const shown = (fill, outlined, on) => {
        const ring = css(outlined).boxShadow.match(/^(rgba?|color|oklab)\([^)]*\)/)?.[0];
        return Math.max(contrast(fill, on), ring && px(ring)[3] === 255 ? contrast(ring, on) : 0);
      };
      const out = [];
      const all = (sel, f) => document.querySelectorAll(sel).forEach((el) => out.push([`${sel} ${el.title || el.textContent}`, ...f(el)]));
      all('.pips span', (el) => [shown(css(el).backgroundColor, el, back(el.parentElement)), 3]);
      all('.composition span', (el) => [shown(css(el).backgroundColor, el.parentElement, back(el.closest('.guess-row'))), 3]);
      all('.biome-legend .swatch', (el) => [shown(css(el).backgroundColor, el, back(el.parentElement)), 3]);
      all('.guess-row', (el) => [contrast(css(el).borderLeftColor, back(el)), 3]);
      all('.play__count, .guess-row__area, .guess-row__num, .mystery__label', (el) => [contrast(css(el).color, back(el)), 7]);
      all('.guess-row .pill, .site-links a, .archive-link a', (el) => [contrast(css(el).color, back(el)), 4.5]);
      document.querySelectorAll('.play .btn, .play input').forEach((el) => { el.disabled = true; });
      all('.play .btn, .play input', (el) => [contrast(css(el).color, back(el)), 4.5]);
      return out;
    });
    expect(found.length).toBeGreaterThan(30);
    expect(found.filter(([, c, need]) => c < need).map(([what, c]) => `${what} ${c.toFixed(2)}`)).toEqual([]);
  });
}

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

for (const theme of ['Dark', 'Light']) test(`${theme} theme: outlines of controls are 3:1 or more, normal and hard mode`, async ({ page }) => {
  await openScenario(page, 'control-outlines');
  await expect(page.locator('.result__biome--chip a')).toBeVisible();
  await page.addStyleTag({ content: '* { transition: none !important; }' });
  const low = async () => (await outlines(page)).filter((o) => o.contrast < 3);
  await openSettings(page);
  await page.getByRole('radio', { name: theme, exact: true }).click();
  expect((await outlines(page)).length).toBeGreaterThan(8);
  expect(await low()).toEqual([]);
  await page.locator('#setting-hard').click();
  await expect(page.locator('.accent-original')).toBeVisible();
  await expect(page.getByRole('combobox')).toBeAttached();
  expect(await low()).toEqual([]);
});

test('outlines of controls keep the theme colour in high contrast', async ({ page }) => {
  await openScenario(page, 'control-outlines');
  await expect(page.locator('.result__biome--chip a')).toBeVisible();
  await page.addStyleTag({ content: '* { transition: none !important; }' });
  await openSettings(page);
  const changed = async () => (await outlines(page)).filter((o) => !o.plain);
  await page.locator('#setting-contrast').click();
  expect(await changed()).toEqual([]);
  await page.getByRole('radio', { name: 'Light', exact: true }).click();
  expect(await changed()).toEqual([]);
});
