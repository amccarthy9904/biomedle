// Shared steps for the e2e tests.
import { expect } from '@playwright/test';

/** Today's and yesterday's answers (display names), as the review lab shows them. */
export async function answers(page) {
  await page.goto('/biomedle/demo');
  const t = async (id) => (await page.getByTestId(id).innerText()).trim();
  return {
    answer: await t('answer'),
    hardAnswer: await t('hard-answer'),
    yesterdayAnswer: await t('yesterday-answer'),
    yesterdayHardAnswer: await t('yesterday-hard-answer'),
  };
}

/** Load a scenario's saved data and open its page. */
export async function openScenario(page, id) {
  await page.goto(`/biomedle/demo?scenario=${id}`);
  await page.waitForURL((u) => !u.pathname.endsWith('/demo'));
  await page.waitForLoadState('domcontentloaded');
}

/** Type a guess and submit it. */
export async function guess(page, name) {
  const input = page.getByRole('combobox');
  await expect(input).toBeEnabled(); // disabled until the day's country has loaded
  await input.fill(name);
  await input.press('Enter');
}

/** Close the guess animation if it is showing. */
export async function closeSand(page) {
  const sand = page.locator('.modal--sand');
  for (let i = 0; i < 3 && (await sand.count()); i += 1) {
    await page.keyboard.press('Space');
    await page.waitForTimeout(150);
  }
  await expect(sand).toHaveCount(0);
}

export async function openSettings(page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.modal--settings')).toBeVisible();
}

export async function openStats(page) {
  await page.getByRole('button', { name: 'Statistics' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

/** Titles of the achievement popups shown, in order, over `ms`. */
export async function collectToasts(page, ms = 20000) {
  const seen = [];
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const t = await page.locator('.toast__title').allInnerTexts();
    if (t.length && t[0] !== seen[seen.length - 1]) seen.push(t[0]);
    await page.waitForTimeout(250);
  }
  return seen;
}
