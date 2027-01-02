import { test, expect } from '@playwright/test';
import { answers, closeSand, guess, openScenario, openStats } from './helpers.mjs';

test('first visit: donut intro with 10 tries; Play closes it for good', async ({ page }) => {
  await openScenario(page, 'first-visit');
  const intro = page.locator('.modal--intro');
  await expect(intro).toBeVisible();
  await expect(intro.getByRole('heading', { name: 'How to play' })).toBeVisible();
  await expect(intro.locator('.intro__donut circle:not(.intro__edge)')).toHaveCount(14);
  await expect(intro.locator('.intro__count strong')).toHaveText('10');
  await expect(intro.locator('.intro__line')).toHaveText('Guess the country from its biomes.');
  await intro.getByRole('button', { name: 'Play' }).click();
  await expect(intro).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.modal--intro')).toHaveCount(0);
});

test('intro in hard mode says 6 tries', async ({ page }) => {
  await openScenario(page, 'first-visit-hard');
  await expect(page.locator('.intro__count strong')).toHaveText('6');
});

test('new day: 10 pips and no guesses', async ({ page }) => {
  await openScenario(page, 'fresh-day');
  await expect(page.locator('.pips span')).toHaveCount(10);
  await expect(page.locator('.guess-list__empty')).toBeVisible();
  await expect(page.locator('.mystery__area')).toBeVisible();
});

test('mid-game: rows with match scores and size hints', async ({ page }) => {
  await openScenario(page, 'mid-game');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await expect(page.locator('.guess-row .pill--icon')).toHaveCount(3);
  await expect(page.locator('.play__count')).toHaveText('7 guesses left');
});

test('one guess left', async ({ page }) => {
  await openScenario(page, 'last-guess');
  await expect(page.locator('.play__count')).toHaveText('1 guess left');
});

test('won today: result, map and countdown', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'won-today');
  await expect(page.locator('.result__kicker')).toHaveText(/Solved in 4\/10/i);
  await expect(page.locator('.result__answer')).toHaveText(a.answer);
  await expect(page.getByTestId('countdown')).toBeVisible();
});

test('lost today', async ({ page }) => {
  await openScenario(page, 'lost-today');
  await expect(page.locator('.result__kicker')).toHaveText(/Out of guesses/i);
});

test('guess animation plays and ends on the match score and size line', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await openScenario(page, 'sand-animation');
  await guess(page, 'Mongolia');
  await expect(page.locator('.modal--sand canvas')).toBeVisible();
  await page.keyboard.press('Space'); // skip to the end
  await expect(page.locator('.sand__score')).toBeVisible();
  await expect(page.locator('.sand__size')).toBeVisible();
  await closeSand(page);
  expect(errors.filter((e) => /CORS|Failed to load/.test(e))).toEqual([]);
});

test('winning today records the game in Statistics', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'fresh-day');
  await guess(page, a.answer);
  await expect(page.locator('.result--won')).toBeVisible();
  await openStats(page);
  await expect(page.locator('.stat-tile').first()).toContainText('1');
});

test('the game shows short biome names', async ({ page }) => {
  await openScenario(page, 'legend-short-names');
  await expect(page.locator('.biome-legend__name')).toHaveText([
    'Tropical pine forests', 'Tropical dry forests', 'Tropical rainforests', 'Mangroves',
  ]);
  await expect(page.locator('.biome-chart__ring')).toHaveAttribute('aria-label', /Tropical pine forests 52%/);
  await expect(page.locator('.game')).not.toContainText('Subtropical');
});

test('review lab lists every short biome name', async ({ page }) => {
  await page.goto('/biomedle/demo');
  await page.getByRole('button', { name: 'Biome names' }).click();
  await expect(page.getByTestId('review-biome-names').locator('li')).toHaveCount(15);
});

test('Kosovo can be guessed by either name, and the pages count it', async ({ page }) => {
  await openScenario(page, 'kosovo');
  await guess(page, 'Kosova');
  await expect(page.locator('.guess-input__error')).toBeEmpty();
  await expect(page.locator('.bm-main')).toContainText('Kosovo');
  await page.goto('/about');
  await expect(page.locator('body')).toContainText('list of 197 answerable countries');
});

test('small islands come up a quarter as often from 2027-03-22', async ({ page }) => {
  await page.goto('/biomedle/demo?scenario=small-islands');
  const rows = page.getByTestId('schedule').locator('tbody tr');
  await expect(rows).toHaveCount(731);
  await expect(page.getByTestId('islands-normal')).toHaveText('19');
  await expect(page.getByTestId('islands-hard')).toHaveText('19');
  await expect(rows.first()).toContainText('2027-03-22');
});

test('the game uses the new schedule once it starts', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-22T16:00:00Z') });
  const { answer } = await answers(page);
  expect(answer).toBe('Andorra');
  await openScenario(page, 'fresh-day');
  await guess(page, answer);
  await closeSand(page);
  await expect(page.locator('.result__map img')).toBeVisible();
});
