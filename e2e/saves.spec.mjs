// Saved games across midnight and across tabs, and storage that doesn't work.
import { test, expect } from '@playwright/test';
import { answers, closeSand, guess, openScenario, openStats } from './helpers.mjs';

const tiles = (page) => page.locator('.stat-tile strong').allInnerTexts();
const carried = (page) => page.getByTestId('carried');

test('midnight keeps a game in progress', async ({ page }) => {
  await page.clock.install();
  await openScenario(page, 'mid-game');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await expect(carried(page)).toHaveCount(0);
  await page.clock.fastForward('24:00:00');
  await expect(carried(page)).toBeVisible();
  await expect(page.locator('.guess-row')).toHaveCount(3);
});

test('midnight brings the new puzzle when nothing was guessed', async ({ page }) => {
  await page.clock.install();
  await openScenario(page, 'fresh-day');
  const label = page.locator('.mystery__label');
  const before = await label.innerText();
  await page.clock.fastForward('24:00:00');
  await expect(label).not.toHaveText(before);
  await expect(carried(page)).toHaveCount(0);
});

for (const [season, now, left, before, after] of [
  ['winter', '2027-01-05T00:30:00Z', /^04:(30|29)/, '#1100', '#1101'],
  ['summer', '2027-07-05T00:30:00Z', /^03:(30|29)/, '#1281', '#1282'],
]) {
  test(`the puzzle changes at midnight Eastern, not UTC (${season})`, async ({ page }) => {
    await page.clock.install({ time: new Date(now) });
    await openScenario(page, 'day-change');
    await expect(page.locator('.mystery__label')).toContainText(before);
    await expect(page.getByTestId('countdown')).toHaveText(left);
    await page.clock.fastForward('04:31:00');
    await expect(page.locator('.mystery__label')).toContainText(after);
    await expect(page.locator('.guess-list__empty')).toBeVisible();
  });
}

test('finishing yesterday’s puzzle counts for yesterday, then offers today’s', async ({ page }) => {
  const a = await answers(page);
  await openScenario(page, 'carried-over');
  await expect(carried(page)).toBeVisible();
  await guess(page, a.yesterdayAnswer);
  await expect(page.locator('.result__answer')).toHaveText(a.yesterdayAnswer);
  await openStats(page);
  expect(await tiles(page)).toEqual(['5', '100', '5', '5']);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Play today’s puzzle' }).click();
  await expect(page.locator('.pips .is-used')).toHaveCount(0);
  await guess(page, a.answer);
  await expect(page.locator('.result__answer')).toHaveText(a.answer);
  await openStats(page);
  expect(await tiles(page)).toEqual(['6', '100', '6', '6']);
});

test('skipping to today’s puzzle leaves yesterday’s in the archive', async ({ page }) => {
  await openScenario(page, 'carried-over');
  await carried(page).getByRole('button', { name: 'Skip to today’s' }).click();
  await expect(carried(page)).toHaveCount(0);
  await expect(page.locator('.guess-row')).toHaveCount(0);
  await page.goto('/biomedle/archive');
  await expect(page.locator('.archive-row').first()).toContainText('In progress');
  await page.locator('.archive-row').first().click();
  await expect(page.locator('.guess-row')).toHaveCount(3);
});

test('two tabs: guesses and the win show in both, and count once', async ({ page, context }) => {
  const a = await answers(page);
  await openScenario(page, 'two-tabs');
  const other = await context.newPage();
  await other.goto('/biomedle');
  await expect(other.locator('.guess-row')).toHaveCount(1);
  await guess(page, 'Mongolia');
  await closeSand(page);
  await expect(other.locator('.guess-row')).toHaveCount(2);
  await guess(other, a.answer);
  await expect(other.locator('.result--won')).toBeVisible();
  await expect(page.locator('.result--won')).toBeVisible();
  await page.reload();
  await expect(page.locator('.result--won')).toBeVisible();
  for (const p of [page, other]) {
    await openStats(p);
    expect(await tiles(p)).toEqual(['1', '100', '1', '1']);
  }
});

test('two tabs: a win on each day gives a streak of 2', async ({ page, context }) => {
  const a = await answers(page);
  const now = Date.now();
  const other = await context.newPage();
  for (const p of [page, other]) await p.clock.install({ time: now - 86400000 });
  await openScenario(page, 'fresh-day');
  await other.goto('/biomedle');
  await guess(page, a.yesterdayAnswer);
  await expect(other.locator('.result--won')).toBeVisible();
  await other.clock.fastForward('24:00:00');
  await guess(other, a.answer);
  await expect(other.locator('.result__answer')).toHaveText(a.answer);
  await openStats(other);
  expect(await tiles(other)).toEqual(['2', '100', '2', '2']);
});

test('damaged saves: a new game and empty statistics', async ({ page }) => {
  await openScenario(page, 'bad-saves');
  await expect(page.locator('.guess-list__empty')).toBeVisible();
  await openStats(page);
  expect(await tiles(page)).toEqual(['0', '0', '0', '0']);
  await page.goto('/biomedle/archive');
  await expect(page.locator('.archive-row').first()).toBeVisible();
});

for (const id of ['storage-blocked', 'storage-full']) {
  test(`${id}: the game still plays and counts for the visit`, async ({ page }) => {
    const a = await answers(page);
    await openScenario(page, id);
    const play = page.getByRole('button', { name: 'Play', exact: true });
    await expect(page.getByRole('combobox')).toBeEnabled();
    if (id === 'storage-blocked') await play.click(); // can't tell this isn't a first visit
    await guess(page, a.answer);
    await expect(page.locator('.result--won')).toBeVisible();
    await openStats(page);
    expect(await tiles(page)).toEqual(['1', '100', '1', '1']);
  });
}

test('a page error shows a message with Reload', async ({ page }) => {
  await openScenario(page, 'storage-full'); // leaves the lab, so the next wait is for the crash page
  await page.goto('/biomedle/demo?scenario=app-error');
  await expect(page.getByRole('alert')).toContainText('Something went wrong');
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
});

test('common short names are accepted', async ({ page }) => {
  await openScenario(page, 'country-names');
  await guess(page, 'UAE');
  await closeSand(page);
  await guess(page, 'St Lucia');
  await closeSand(page);
  await expect(page.locator('.guess-row')).toHaveCount(2);
  await expect(page.locator('.game')).toContainText('United Arab Emirates');
  await expect(page.locator('.game')).toContainText('Saint Lucia');
});

test('local runs never ask Google for ads', async ({ page }) => {
  const google = [];
  page.on('request', (r) => { if (/googlesyndication|doubleclick|fundingchoices/.test(r.url())) google.push(r.url()); });
  await openScenario(page, 'fresh-day');
  await expect(page.getByTestId('ad-game')).toBeAttached(); // the slot's space is still there to review
  await page.waitForLoadState('networkidle');
  expect(google).toEqual([]);
});
