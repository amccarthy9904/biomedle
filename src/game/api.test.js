import {
  ApiError, toCountryData, hasCountryData, fetchCountryData, countryImageUrl, fetchCountryImage, IMAGE_BASE,
} from './api';
import COUNTRY_DATA from './countryData.json';
import { COUNTRIES } from './countries';
import { ANSWER_POOL, AVAILABLE } from './answerPool';

describe('toCountryData', () => {
  test('converts m^2 to km^2 and drops zero shares', () => {
    expect(toCountryData('peru', { total_area: 1.285e12, eco_data: { forest: 0.6, desert: 0, coast: 0.4 } }))
      .toEqual({ key: 'peru', areaKm2: 1285000, biomes: { forest: 0.6, coast: 0.4 } });
  });
  test('throws ApiError on missing item or eco_data', () => {
    expect(() => toCountryData('x', undefined)).toThrow(ApiError);
    expect(() => toCountryData('x', { total_area: 1 })).toThrow(ApiError);
  });
});

describe('fetchCountryData', () => {
  const data = { ok1: { total_area: 5e12, eco_data: { forest: 0.5, desert: 0 } } };
  test('resolves from the given data', async () => {
    await expect(fetchCountryData('ok1', data)).resolves.toEqual({ key: 'ok1', areaKm2: 5000000, biomes: { forest: 0.5 } });
  });
  test('unknown key rejects with ApiError', async () => {
    await expect(fetchCountryData('nope', data)).rejects.toBeInstanceOf(ApiError);
  });
  test('does not treat Object.prototype names as countries', async () => {
    expect(hasCountryData('toString', data)).toBe(false);
    await expect(fetchCountryData('constructor', data)).rejects.toBeInstanceOf(ApiError);
  });
});

describe('bundled countryData.json', () => {
  test('has every guessable country and every answer', () => {
    const missing = COUNTRIES.map((c) => c.key).filter((k) => !hasCountryData(k));
    expect(missing).toEqual([]);
    expect(ANSWER_POOL.filter((k) => !hasCountryData(k))).toEqual([]);
  });
  test('holds only the 197 game countries (no territories or other leftovers)', () => {
    expect(Object.keys(COUNTRY_DATA).sort()).toEqual(COUNTRIES.map((c) => c.key).sort());
  });
  test('every entry has a positive area and shares summing to about 1', () => {
    for (const [key, item] of Object.entries(COUNTRY_DATA)) {
      const sum = Object.values(item.eco_data).reduce((a, b) => a + b, 0);
      expect([key, item.total_area > 0]).toEqual([key, true]);
      expect([key, Math.abs(sum - 1) < 0.01]).toEqual([key, true]);
    }
  });
});

describe('border data of 2027-01-01 (LSIB, with published areas for scattered islands)', () => {
  const km2 = (k) => COUNTRY_DATA[k].total_area / 1e6;
  test('Kosovo is separate from Serbia, and Tuvalu has its published area', () => {
    expect(km2('kosovo')).toBeCloseTo(10886, -2);
    expect(km2('serbia')).toBeCloseTo(77301, -2);
    expect(km2('tuvalu')).toBe(26);
  });
  test('mangroves the source map gets wrong stay out of the small Caribbean countries', () => {
    for (const k of ['grenada', 'saint kitts and nevis', 'saint vincent and the grenadines']) {
      expect([k, COUNTRY_DATA[k].eco_data.Mangroves]).toEqual([k, undefined]);
    }
  });
});

describe('fetchCountryImage', () => {
  class FakeImage {
    set src(url) {
      this.url = url;
      setTimeout(() => (url.includes('broken') ? this.onerror() : this.onload()), 0);
    }
  }
  test('URL-encodes the key under IMAGE_BASE', () => {
    expect(countryImageUrl('tanzania, united republic of'))
      .toBe(`${IMAGE_BASE}/tanzania%2C%20united%20republic%20of.webp`);
  });
  test('resolves with the URL once loaded', async () => {
    await expect(fetchCountryImage('peru', { ImageImpl: FakeImage })).resolves.toBe(`${IMAGE_BASE}/peru.webp`);
  });
  test('tries a failed image once more', async () => {
    let tries = 0;
    class FailsOnce {
      set src(url) {
        tries += 1;
        const n = tries;
        setTimeout(() => (n === 1 ? this.onerror() : this.onload()), 0);
      }
    }
    await expect(fetchCountryImage('peru', { ImageImpl: FailsOnce, retryDelay: 0 })).resolves.toBe(`${IMAGE_BASE}/peru.webp`);
    expect(tries).toBe(2);
  });
  test('rejects with ApiError when the image fails twice', async () => {
    await expect(fetchCountryImage('broken', { ImageImpl: FakeImage, retryDelay: 0 })).rejects.toBeInstanceOf(ApiError);
  });
});

describe('answer pool and guessable countries', () => {
  test('every country in the guess list is guessable', () => {
    expect(COUNTRIES.filter((c) => !AVAILABLE.has(c.key)).map((c) => c.key)).toEqual([]);
  });
  test('the answer pool is exactly the 197 countries in the guess list', () => {
    expect(ANSWER_POOL).toHaveLength(197);
    expect([...ANSWER_POOL].sort()).toEqual(COUNTRIES.map((c) => c.key).sort());
    expect(ANSWER_POOL.every((k) => AVAILABLE.has(k))).toBe(true);
  });
  test('territories and Western Sahara are not in the guess list', () => {
    const keys = new Set(COUNTRIES.map((c) => c.key));
    for (const k of ['greenland', 'puerto rico', 'hong kong', 'gibraltar', 'antarctica', 'western sahara']) {
      expect([k, keys.has(k)]).toEqual([k, false]);
    }
    for (const k of ['taiwan, province of china', 'palestine, state of', 'holy see', 'united states of america']) {
      expect([k, keys.has(k)]).toEqual([k, true]);
    }
  });
});
