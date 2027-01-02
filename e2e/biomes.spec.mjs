import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

const isDesktop = (page) => page.viewportSize().width >= 1100;

test('biomes index lists every biome with a link', async ({ page }) => {
  await openScenario(page, 'page-biomes');
  await expect(page).toHaveTitle(/Biomes/);
  await expect(page.locator('.biome-card')).toHaveCount(15);
  await page.locator('.biome-card a', { hasText: 'Tundra' }).click();
  await expect(page).toHaveURL(/\/biomes\/tundra/);
  await expect(page.locator('.site-links')).toContainText('Biomes');
});

test('biome page: short name, photo, facts (no country lists), text, bottom ad', async ({ page }) => {
  await openScenario(page, 'biome-tundra');
  await expect(page).toHaveTitle('Tundra | Biomes | Biomedle');
  await expect(page.locator('.biome-page__title')).toHaveText('Tundra');
  await expect(page.locator('.biome-page__photo img')).toBeVisible();
  await expect(page.locator('.biome-facts dd')).toHaveCount(4);
  await expect(page.locator('.biome-page h3', { hasText: 'Plants and animals' })).toBeVisible();
  await expect(page.locator('.biome-guide-tip')).toBeVisible();
  await expect(page.getByTestId('ad-biomeBottom')).toHaveCount(1);
});

test('side ad only on wide screens, on the right', async ({ page }) => {
  await openScenario(page, 'biome-tundra');
  if (!isDesktop(page)) {
    await expect(page.getByTestId('ad-biomeSide')).toHaveCount(0);
    return;
  }
  const side = page.getByTestId('ad-biomeSide');
  await expect(side).toHaveCount(1);
  const article = await page.locator('.biome-page').boundingBox();
  expect((await side.boundingBox()).x).toBeGreaterThan(article.x + article.width);
});

test('long full names are shortened, with the full name noted', async ({ page }) => {
  await openScenario(page, 'biome-rainforest');
  await expect(page.locator('.biome-page__title')).toHaveText('Tropical rainforests');
  await expect(page.locator('.biome-page__full')).toContainText('Tropical & Subtropical Moist Broadleaf Forests');
});

test('every biome page has its guide text and tip', async ({ page }) => {
  for (const id of ['biome-mangroves', 'biome-rock-ice']) {
    await openScenario(page, id);
    await expect(page.locator('.biome-page h3', { hasText: 'Where it is found' })).toBeVisible();
    await expect(page.locator('.biome-guide-tip')).toBeVisible();
  }
  await expect(page.locator('.biome-facts')).toContainText('0 countries');
});

test('result screen links to the main biome with its short name', async ({ page }) => {
  await openScenario(page, 'won-biome-link');
  const link = page.getByTestId('main-biome').locator('a');
  await expect(link).toHaveAttribute('href', /^\/biomes\/[a-z-]+$/);
  await expect(link).toContainText('Main biome:');
  const short = (await link.locator('strong').innerText()).trim();
  await link.click();
  await expect(page.locator('.biome-page__title')).toHaveText(short);
});

test('no biome link while the game is in progress', async ({ page }) => {
  await openScenario(page, 'mid-game');
  await expect(page.getByTestId('main-biome')).toHaveCount(0);
});

test('guide tip sits inside the article and never over the ads', async ({ page }) => {
  await openScenario(page, 'biome-mediterranean');
  const tip = await page.locator('.biome-guide-tip').boundingBox();
  const article = await page.locator('.biome-page').boundingBox();
  expect(tip.y).toBeGreaterThanOrEqual(article.y);
  expect(tip.y + tip.height).toBeLessThanOrEqual(article.y + article.height);
  expect(tip.x + tip.width).toBeLessThanOrEqual(article.x + article.width);
  const bottom = await page.getByTestId('ad-biomeBottom').boundingBox();
  expect(bottom.y).toBeGreaterThanOrEqual(article.y + article.height);
  expect(await page.locator('.biome-guide-tip').evaluate((e) => getComputedStyle(e).position)).toBe('static');
});

test('index photos: from the image server, sharp, never the largest file', async ({ page }) => {
  await openScenario(page, 'biome-photo-sizes');
  const imgs = page.locator('.biome-card img');
  await expect(imgs).toHaveCount(15);
  for (const img of await imgs.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e) => e.complete && e.currentSrc)).toMatch(isDesktop(page) ? /\/__img\/biomes\/[a-z-]+\.webp$/ : /\/__img\/biomes\/[a-z-]+-960\.webp$/);
    expect(await img.evaluate((e) => e.naturalWidth)).toBeGreaterThan(0);
  }
});

test('biome page photo has at least as many pixels as the space it fills', async ({ page }) => {
  await openScenario(page, 'biome-photo-hd');
  const img = page.locator('.biome-page__photo img');
  await expect.poll(() => img.evaluate((e) => e.complete && e.currentSrc)).toContain(isDesktop(page) ? '-960.webp' : '-1280.webp');
  const natural = await img.evaluate(async (e) => {
    const file = new Image();
    file.src = e.currentSrc;
    await file.decode();
    return file.naturalWidth;
  });
  const needed = await img.evaluate((e) => e.getBoundingClientRect().width * window.devicePixelRatio);
  expect(natural).toBeGreaterThanOrEqual(needed);
});

test('opening a biome starts at the top of its page; Back returns to the same spot', async ({ page }) => {
  await openScenario(page, 'page-biomes');
  const card = page.locator('.biome-card a', { hasText: 'Mangroves' });
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 100));
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(100);
  await card.click();
  await expect(page.locator('.biome-page__title')).toHaveText('Mangroves');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Same from a link at the bottom of a biome page.
  await page.locator('.site-links a', { hasText: 'About' }).click();
  await expect(page).toHaveURL(/\/about/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await page.goBack();
  await expect(page.locator('.biome-card')).toHaveCount(15);
  await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(60);
});
