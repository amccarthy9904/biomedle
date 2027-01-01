import { test, expect } from '@playwright/test';
import { answers, closeSand, guess, openScenario, openSettings, openStats } from './helpers.mjs';

const accent = (page) => page.evaluate(() => getComputedStyle(document.querySelector('.bm')).getPropertyValue('--hard-accent').trim());
const hardAttr = (page) => page.evaluate(() => document.documentElement.dataset.hard);

test('hard mode: own country, black and pink, 6 guesses, area shown', async ({ page }) => {
  const a = await answers(page);
  expect(a.hardAnswer).not.toBe(a.answer);
  await openScenario(page, 'hard-fresh');
  expect(await hardAttr(page)).toBe('on');
  expect(await accent(page)).toBe('#fa647f');
  await expect(page.locator('.pips span')).toHaveCount(6);
  await expect(page.locator('.pill--hard')).toBeVisible();
  await expect(page.locator('.mystery__area')).toHaveText(/km²/);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.bm')).backgroundColor);
  expect(bg).toBe('rgb(0, 0, 0)');
});

test('hard mode: size hints on rows and in the animation', async ({ page }) => {
  await openScenario(page, 'hard-mid-game');
  await expect(page.locator('.guess-row')).toHaveCount(3);
  await expect(page.locator('.guess-row .pill--icon')).toHaveCount(3);
  await guess(page, 'Mongolia');
  await page.keyboard.press('Space');
  await expect(page.locator('.sand__score')).toBeVisible();
  await expect(page.locator('.sand__size')).toBeVisible();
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

/** Contrast between an element's text and its own background, as the browser paints them. */
const textContrast = (locator) => locator.evaluate((el) => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const lum = (colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const style = getComputedStyle(el);
  const [hi, lo] = [lum(style.color), lum(style.backgroundColor)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
});

test('hard mode: button text reads at 4.5:1 in every colour, dark and light', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScenario(page, 'hard-buttons');
  await page.addStyleTag({ content: '* { transition: none !important; }' });
  const guessButton = page.locator('.guess-input__row .btn--primary');
  const low = [];
  for (const theme of ['Dark', 'Light']) {
    await openSettings(page);
    await page.getByRole('radio', { name: theme, exact: true }).click();
    const swatches = page.locator('.accent-swatch');
    await expect(swatches).toHaveCount(14);
    for (let i = 0; i < 14; i += 1) {
      await swatches.nth(i).click();
      const name = `${theme} ${await swatches.nth(i).getAttribute('aria-label')}`;
      for (const [what, el] of [['Guess', guessButton], ['setting', page.locator('.segmented__opt.is-on').first()]]) {
        const ratio = await textContrast(el);
        if (ratio < 4.5) low.push(`${name}, ${what}: ${ratio.toFixed(2)}`);
      }
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('.modal--settings')).toHaveCount(0);
    const rest = await guessButton.evaluate((el) => getComputedStyle(el).backgroundColor);
    await guessButton.hover();
    expect(await guessButton.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(rest);
    const hovered = await textContrast(guessButton);
    if (hovered < 4.5) low.push(`${theme} hover: ${hovered.toFixed(2)}`);
    await page.mouse.move(0, 0);
  }
  expect(low).toEqual([]);
});
