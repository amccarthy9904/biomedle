import { test, expect } from '@playwright/test';
import { openScenario } from './helpers.mjs';

const MAPS = { tuvalu: 9, maldives: 3, marshall: 12, kiribati: 12, mauritius: 4, palau: 3, micronesia: 4, seychelles: 6, tonga: 6 };

for (const [id, count] of Object.entries(MAPS)) {
  test(`island map: ${id} shows its names, apart from each other and inside the card`, async ({ page }) => {
    await openScenario(page, `island-map-${id}`);
    const labels = page.locator('.result__map-label');
    await expect(labels).toHaveCount(count);
    await expect(page.locator('.result__map figcaption')).toContainText(/Biome map of .+\. .+\./);
    await expect.poll(() => page.locator('.result__map img').evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
    const card = await page.locator('.result').boundingBox();
    const boxes = await labels.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    boxes.forEach((a, i) => {
      expect(a[0]).toBeGreaterThanOrEqual(card.x);
      expect(a[2]).toBeLessThanOrEqual(card.x + card.width);
      boxes.slice(i + 1).forEach((b) => expect(a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]).toBe(false));
    });
  });
}

test('other countries keep the plain caption', async ({ page }) => {
  await openScenario(page, 'won-today');
  await expect(page.locator('.result__map figcaption')).toHaveText(/^Biome map of [^.]+$/);
});
