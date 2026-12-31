import { test, expect } from '@playwright/test';
import { answers, closeSand, guess, openScenario, openSettings, openStats } from './helpers.mjs';

const accent = (page) => page.evaluate(() => getComputedStyle(document.querySelector('.bm')).getPropertyValue('--hard-accent').trim());
const hardAttr = (page) => page.evaluate(() => document.documentElement.dataset.hard);

test('hard mode: own country, black and pink, 6 guesses, no area', async ({ page }) => {
  const a = await answers(page);
  expect(a.hardAnswer).not.toBe(a.answer);
  await openScenario(page, 'hard-fresh');
  expect(await hardAttr(page)).toBe('on');
  expect(await accent(page)).toBe('#fa647f');
  await expect(page.locator('.pips span')).toHaveCount(6);
  await expect(page.locator('.pill--hard')).toBeVisible();
  await expect(page.locator('.mystery__area:not(.pill--hard)')).toHaveCount(0);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.bm')).backgroundColor);
  expect(bg).toBe('rgb(0, 0, 0)');
});

test('hard mode: no size hints on rows or in the animation', async ({ page }) => {
  await openScenario(page, 'hard-mid-game');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await expect(page.locator('.guess-row .pill--icon')).toHaveCount(0);
  await guess(page, 'Mongolia');
  await page.keyboard.press('Space');
  await expect(page.locator('.sand__score')).toBeVisible();
  await expect(page.locator('.sand__size')).toHaveCount(0);
  await closeSand(page);
});

test('hard mode win: result, share tag and separate stats', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'hard-won');
  await expect(page.locator('.result__kicker')).toHaveText(/Solved in 3\/6 · Hard mode/i);
  await expect(page.locator('.result__answer')).toHaveText(a.hardAnswer);
  await openStats(page);
  await expect(page.getByRole('dialog')).toContainText('Statistics · Hard mode');
  await expect(page.locator('.dist li')).toHaveCount(6);
});

test('colour picker shows only in hard mode and changes the accent', async ({ page }) => {
  await openScenario(page, 'fresh-day');
  await openSettings(page);
  await expect(page.locator('.accent-picker')).toHaveCount(0);
  await page.locator('#setting-hard').click();
  await expect(page.locator('.accent-picker [role="radio"]')).toHaveCount(15);
  await page.getByRole('radio', { name: 'Tundra' }).click();
  expect(await accent(page)).toBe('#578aba');
  expect(await hardAttr(page)).toBe('on');
  await page.getByRole('radio', { name: 'Original colours' }).click();
  expect(await hardAttr(page)).toBe('off');
});

test('original colours: normal theme, still hard rules', async ({ page }) => {
  await openScenario(page, 'hard-keep-colours');
  expect(await hardAttr(page)).toBe('off');
  await expect(page.locator('.pips span')).toHaveCount(6);
});

test('picked accent survives a reload', async ({ page }) => {
  await openScenario(page, 'hard-accent');
  expect(await accent(page)).toBe('#578aba');
  await page.reload();
  expect(await accent(page)).toBe('#578aba');
});

test('both puzzles: switching modes keeps each game', async ({ page }) => {
  await openScenario(page, 'hard-both-modes');
  await expect(page.locator('.result--won')).toBeVisible();
  await openSettings(page);
  await page.locator('#setting-hard').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.guess-row')).toHaveCount(2);
  await expect(page.locator('.play__count')).toHaveText('4 guesses left');
  await openSettings(page);
  await page.locator('#setting-hard').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.result--won')).toBeVisible();
});

test('hard mode archive serves the hard puzzle', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'hard-archive');
  await expect(page.locator('.result__answer')).toHaveText(a.yesterdayHardAnswer);
  await expect(page.locator('.pill--hard')).toHaveCount(0);
  await page.goto('/biomedle/archive');
  await expect(page.locator('.archive-status--won')).toHaveCount(1);
  await openSettings(page);
  await page.locator('#setting-hard').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.archive-status--won')).toHaveCount(0);
});

test('hard mode: Dark/Light switch changes the theme', async ({ page }) => {
  const bg = () => page.evaluate(() => getComputedStyle(document.querySelector('.bm')).backgroundColor);
  await openScenario(page, 'hard-light');
  expect(await hardAttr(page)).toBe('on');
  expect(await bg()).toBe('rgb(255, 255, 255)');
  await openSettings(page);
  await expect(page.locator('.setting--accent .setting__hint')).toHaveText('White, with a biome colour of your choice');
  await page.getByRole('radio', { name: 'Dark' }).click();
  expect(await bg()).toBe('rgb(0, 0, 0)');
  await expect(page.locator('.setting--accent .setting__hint')).toHaveText('Black, with a biome colour of your choice');
  await page.getByRole('radio', { name: 'Light' }).click();
  expect(await bg()).toBe('rgb(255, 255, 255)');
  await page.reload();
  expect(await bg()).toBe('rgb(255, 255, 255)');
});
