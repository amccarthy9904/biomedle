import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

test.describe('Guess button', () => {
  test.beforeEach(async ({ page }) => {
    await openScenario(page, 'guess-button');
    await expect(page.getByRole('combobox')).toBeEnabled();
    await page.getByRole('combobox').fill('united');
  });
  const highlighted = (page) => page.locator('.combobox__list .is-active');
  const button = (page) => page.getByRole('button', { name: 'Guess', exact: true });

  test('guesses the suggestion picked with the arrow keys', async ({ page }) => {
    await page.getByRole('combobox').press('ArrowDown');
    const name = (await highlighted(page).innerText()).trim();
    await button(page).click();
    await expect(page.locator('.guess-input__error')).toBeEmpty();
    await expect(page.locator('.bm-main')).toContainText(name);
    await expect(page.getByRole('combobox')).toHaveValue('');
  });

  test('a slow press still counts, and so does Tab then Space', async ({ page }) => {
    await page.getByRole('combobox').press('ArrowDown');
    await button(page).click({ delay: 400 }); // longer than the list's closing delay
    await expect(page.getByRole('combobox')).toHaveValue('');
    await expect(page.getByRole('combobox')).toBeEnabled();
    await page.getByRole('combobox').fill('united');
    await page.getByRole('combobox').press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(page.locator('.combobox__list')).toHaveCount(0);
    await page.keyboard.press('Space');
    await expect(page.getByRole('combobox')).toHaveValue('');
    await expect(page.locator('.guess-input__error')).toBeEmpty();
  });

  test('after Escape nothing is highlighted, so nothing is guessed', async ({ page }) => {
    await page.getByRole('combobox').press('ArrowDown');
    await page.getByRole('combobox').press('Escape');
    await button(page).click();
    await expect(page.locator('.guess-input__error')).toContainText('isn’t in the country list');
  });
});

for (const shift of [false, true]) {
  test(`${shift ? 'Shift+Tab' : 'Tab'} stays inside Settings`, async ({ page }) => {
    await openScenario(page, 'dialog-focus');
    const opener = page.getByRole('button', { name: 'Settings' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const seen = new Set();
    for (let i = 0; i < 25; i += 1) {
      await page.keyboard.press(shift ? 'Shift+Tab' : 'Tab');
      const at = await page.evaluate(() => {
        const d = document.querySelector('[role=dialog]');
        const el = document.activeElement;
        return d.contains(el) && el !== d ? [...d.querySelectorAll('*')].indexOf(el) : -1;
      });
      expect(at).toBeGreaterThanOrEqual(0);
      seen.add(at);
    }
    expect(seen.size).toBeGreaterThan(2);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
}
