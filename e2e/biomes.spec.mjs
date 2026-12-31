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
