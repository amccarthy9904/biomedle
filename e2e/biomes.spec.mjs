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
  await openScenario(page, 'biome-rail-right');
  await expect(page).toHaveTitle('Tundra | Biomes | Biomedle');
  await expect(page.locator('.biome-page__title')).toHaveText('Tundra');
  await expect(page.locator('.biome-page__photo img')).toBeVisible();
  await expect(page.locator('.biome-facts dd')).toHaveCount(4);
  await expect(page.locator('.biome-page h3', { hasText: 'Plants and animals' })).toBeVisible();
  await expect(page.locator('.biome-tip')).toBeVisible();
  await expect(page.getByTestId('ad-biomeBottom')).toHaveCount(1);
});

test('side ad only on wide screens, on the chosen side', async ({ page }) => {
  await openScenario(page, 'biome-rail-right');
  if (!isDesktop(page)) {
    await expect(page.getByTestId('ad-biomeSide')).toHaveCount(0);
    return;
  }
  const side = page.getByTestId('ad-biomeSide');
  await expect(side).toHaveCount(1);
  const article = await page.locator('.biome-page').boundingBox();
  expect((await side.boundingBox()).x).toBeGreaterThan(article.x + article.width);
  await openScenario(page, 'biome-rail-left');
  const left = await page.getByTestId('ad-biomeSide').boundingBox();
  expect(left.x + left.width).toBeLessThan((await page.locator('.biome-page').boundingBox()).x);
  await openScenario(page, 'biome-no-rail');
  await expect(page.getByTestId('ad-biomeSide')).toHaveCount(0);
});

test('long full names are shortened, with the full name noted', async ({ page }) => {
  await openScenario(page, 'biome-rainforest');
  await expect(page.locator('.biome-page__title')).toHaveText('Tropical rainforests');
  await expect(page.locator('.biome-page__full')).toContainText('Tropical & Subtropical Moist Broadleaf Forests');
});

test('biome without text yet shows a draft marker', async ({ page }) => {
  await openScenario(page, 'biome-no-text');
  await expect(page.locator('.biome-page__draft')).toBeVisible();
});

for (const style of ['chip', 'card', 'text']) {
  test(`result screen links to the main biome (${style})`, async ({ page }) => {
    await openScenario(page, `won-biome-${style}`);
    const link = page.getByTestId('main-biome').locator('a');
    await expect(link).toHaveAttribute('href', /^\/biomes\/[a-z-]+$/);
    await link.click();
    await expect(page.locator('.biome-page__title')).toBeVisible();
  });
}

test('no biome link while the game is in progress', async ({ page }) => {
  await openScenario(page, 'mid-game');
  await expect(page.getByTestId('main-biome')).toHaveCount(0);
});
