import {
  BIOME_COLORS, BIOME_COLORS_CB, BIOME_COLORS_DARK, BIOME_COLORS_LIGHT, biomeColor, biomeLabel, formatArea, mapColor, needsRepaint, setPalette,
} from './biomes';
import countryData from './countryData.json';

describe('formatArea', () => {
  test('rounds to 3 significant figures', () => {
    expect(formatArea(9824608)).toBe('9,820,000 km²');
    expect(formatArea(85441.3)).toBe('85,400 km²');
    expect(formatArea(1025)).toBe('1,030 km²');
    expect(formatArea(642)).toBe('642 km²');
  });
  test('keeps decimals for tiny countries', () => {
    expect(formatArea(21.8)).toBe('21.8 km²');
    expect(formatArea(15.83)).toBe('15.8 km²');
    expect(formatArea(0.44)).toBe('0.44 km²');
  });
});

describe('biomeLabel', () => {
  test("shows RESOLVE's 'N/A' (Rock and Ice) as Rock and Ice", () => {
    expect(biomeLabel('N/A')).toBe('Rock and Ice');
  });
  test('leaves other biome names as they are', () => {
    expect(biomeLabel('Tundra')).toBe('Tundra');
  });
});

describe('theme palettes', () => {
  const RAINFOREST = 'Tropical & Subtropical Moist Broadleaf Forests';
  afterEach(() => setPalette({}));

  test.each([
    ['dark theme', BIOME_COLORS_DARK],
    ['colourblind', BIOME_COLORS_CB],
  ])('%s colours have a contrast of at least 3 on every dark background', (_, palette) => {
    const lum = (hex) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    // Card, guess bar, correct row, won card; hard mode card and guess bar (Game.css).
    for (const bg of ['#172019', '#1f2a22', '#19301e', '#1a3320', '#121212', '#1c1c1c']) {
      for (const [name, color] of Object.entries(palette)) {
        const ratio = (lum(color) + 0.05) / (lum(bg) + 0.05);
        expect(ratio, `${name} on ${bg}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test('dark theme draws lighter greens, light theme the map colour', () => {
    setPalette({ theme: 'dark' });
    expect(biomeColor(RAINFOREST)).toBe('#6E8120');
    expect(mapColor(RAINFOREST)).toBe(BIOME_COLORS[RAINFOREST]);
    setPalette({ theme: 'light' });
    expect(biomeColor(RAINFOREST)).toBe(BIOME_COLORS[RAINFOREST]);
  });

  test('colourblind mode uses one palette in both themes', () => {
    const CONIFER = 'Temperate Conifer Forests';
    for (const theme of ['dark', 'light']) {
      setPalette({ theme, colorblind: true });
      expect(biomeColor(CONIFER)).toBe(BIOME_COLORS_CB[CONIFER]);
    }
  });

  // Smallest OKLab distance allowed between two biomes that each cover 1% or more of the same country.
  test.each([
    ['colourblind colours, in every kind of vision', BIOME_COLORS_CB, 0.085, 4],
    ['dark theme colours', BIOME_COLORS_DARK, 0.09, 1],
    ['light theme colours', BIOME_COLORS_LIGHT, 0.09, 1],
  ])('biomes that share a country stay apart: %s', (_, palette, apart, visions) => {
    const mul = (m, c) => m.map((r) => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]);
    // Linear RGB. Protan and deutan: Machado et al. 2009, severity 1. Tritan: Brettel et al. 1997, two half-planes.
    const views = [
      (c) => c,
      (c) => mul([[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]], c),
      (c) => mul([[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]], c),
      (c) => mul(0.03901 * c[0] - 0.02788 * c[1] - 0.01113 * c[2] >= 0
        ? [[1.01277, 0.13548, -0.14826], [-0.01243, 0.86812, 0.14431], [0.07589, 0.805, 0.11911]]
        : [[0.93678, 0.18979, -0.12657], [0.06154, 0.81526, 0.1232], [-0.37562, 1.12767, 0.24796]], c),
    ];
    const oklab = (c) => {
      const lms = mul([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566],
        [0.0883024619, 0.2817188376, 0.6299787005]], c.map((v) => Math.min(1, Math.max(0, v)))).map(Math.cbrt);
      return mul([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099],
        [0.0259040371, 0.7827717662, -0.808675766]], lms);
    };
    const seen = (name) => {
      const c = [1, 3, 5].map((i) => {
        const v = parseInt(palette[name].slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return views.slice(0, visions).map((view) => oklab(view(c)));
    };
    const pairs = new Set();
    for (const { eco_data: eco } of Object.values(countryData)) {
      const names = Object.keys(eco).filter((n) => eco[n] >= 0.01).sort();
      names.forEach((a, i) => names.slice(i + 1).forEach((b) => pairs.add(`${a}|${b}`)));
    }
    expect(pairs.size).toBeGreaterThan(50);
    const close = [...pairs].filter((pair) => {
      const [a, b] = pair.split('|').map(seen);
      return Math.min(...a.map((p, i) => Math.hypot(...p.map((v, k) => v - b[i][k])))) < apart;
    });
    expect(close).toEqual([]);
  });

  test('only maps whose colours change are repainted', () => {
    setPalette({ theme: 'dark' });
    expect(needsRepaint({ [RAINFOREST]: 0.4, Tundra: 0.6 })).toBe(true);
    expect(needsRepaint({ Tundra: 1 })).toBe(false);
    setPalette({ theme: 'light' });
    expect(needsRepaint({ [RAINFOREST]: 1 })).toBe(false);
    expect(needsRepaint({ 'Tropical & Subtropical Coniferous Forests': 1 })).toBe(true);
  });
});
