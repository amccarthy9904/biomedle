import { ISLAND_MAPS } from './islandMaps';
import { COUNTRY_BY_KEY } from './countries';

test('every island map belongs to a country, with names inside the picture and a note', () => {
  expect(Object.keys(ISLAND_MAPS)).toHaveLength(9);
  for (const [key, { labels, note }] of Object.entries(ISLAND_MAPS)) {
    expect([key, COUNTRY_BY_KEY.has(key)]).toEqual([key, true]);
    expect(note).toMatch(/\.$/);
    expect(new Set(labels.map(([n]) => n)).size).toBe(labels.length);
    for (const [name, x, y] of labels) expect([name, x > 0 && x < 100 && y > 0 && y < 100]).toEqual([name, true]);
  }
});
