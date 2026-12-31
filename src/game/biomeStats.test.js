import { biomeStats } from './biomeStats';
import { BIOME_TEXTS } from '../content/biomeTexts';
import { BIOME_INFO, biomeBySlug, biomePath, biomeShort, mainBiome } from './biomeInfo';

describe('biome stats', () => {
  test('counts from a small data set', () => {
    const data = {
      a: { eco_data: { Tundra: 0.5, Deserts: 0.5 }, total_area: 2e6 },
      b: { eco_data: { Tundra: 0.005, Deserts: 0.995 }, total_area: 2e6 },
    };
    expect(biomeStats('Tundra', data)).toMatchObject({ countriesWith: 1, countriesMain: 1 });
    expect(biomeStats('Tundra', data).worldShare).toBeCloseTo(0.2525);
    expect(biomeStats('Tundra', data).areaKm2).toBeCloseTo(1.01);
  });
  test('world shares of all biomes add up to about all land', () => {
    const total = Object.keys(BIOME_INFO).reduce((s, n) => s + biomeStats(n).worldShare, 0);
    expect(total).toBeGreaterThan(0.95);
    expect(total).toBeLessThanOrEqual(1.0001);
  });
});

describe('biome names and pages', () => {
  test('every biome has a short name of at most 28 characters and a unique slug', () => {
    const slugs = new Set();
    for (const name of Object.keys(BIOME_INFO)) {
      expect(biomeShort(name).length).toBeLessThanOrEqual(28);
      expect(biomeBySlug(BIOME_INFO[name].img)).toBe(name);
      slugs.add(BIOME_INFO[name].img);
    }
    expect(slugs.size).toBe(Object.keys(BIOME_INFO).length);
  });
  test('main biome is the largest share', () => {
    expect(mainBiome({ Tundra: 0.2, Mangroves: 0.7, 'N/A': 0.1 })).toBe('Mangroves');
    expect(biomePath('Tundra')).toBe('/biomes/tundra');
    expect(mainBiome({})).toBeUndefined();
  });
});

describe('biome guide texts', () => {
  test('every biome page has an intro, at least three sections and a tip', () => {
    for (const info of Object.values(BIOME_INFO)) {
      const t = BIOME_TEXTS[info.img];
      expect(t, info.img).toBeDefined();
      expect(t.intro.length).toBeGreaterThan(80);
      expect(t.sections.length).toBeGreaterThanOrEqual(3);
      expect(t.tip.length).toBeGreaterThan(80);
    }
    expect(Object.keys(BIOME_TEXTS).sort()).toEqual(Object.values(BIOME_INFO).map((i) => i.img).sort());
  });
});
