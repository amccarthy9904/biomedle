import {
  BIOME_COLORS, BIOME_COLORS_DARK, biomeColor, biomeLabel, formatArea, mapColor, needsRepaint, pageColor, setPalette,
} from './biomes';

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

  test('dark theme colours have a contrast of at least 3 on every dark background', () => {
    const lum = (hex) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    // Card, guess bar, correct row, won card; hard mode card and guess bar (Game.css).
    for (const bg of ['#172019', '#1f2a22', '#19301e', '#1a3320', '#121212', '#1c1c1c']) {
      for (const [name, color] of Object.entries(BIOME_COLORS_DARK)) {
        const ratio = (lum(color) + 0.05) / (lum(bg) + 0.05);
        expect(ratio, `${name} on ${bg}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test('dark theme draws lighter greens, light theme the map colours', () => {
    setPalette({ theme: 'dark' });
    expect(biomeColor(RAINFOREST)).toBe('#6E8120');
    expect(mapColor(RAINFOREST)).toBe(BIOME_COLORS[RAINFOREST]);
    setPalette({ theme: 'light' });
    expect(biomeColor(RAINFOREST)).toBe(BIOME_COLORS[RAINFOREST]);
  });

  test('page swatches follow the theme but not the colourblind palette', () => {
    setPalette({ theme: 'dark', colorblind: true });
    expect(pageColor(RAINFOREST)).toBe(BIOME_COLORS_DARK[RAINFOREST]);
  });

  test('only maps whose colours change are repainted', () => {
    setPalette({ theme: 'dark' });
    expect(needsRepaint({ [RAINFOREST]: 0.4, Tundra: 0.6 })).toBe(true);
    expect(needsRepaint({ Tundra: 1 })).toBe(false);
    setPalette({ theme: 'light' });
    expect(needsRepaint({ [RAINFOREST]: 1 })).toBe(false);
  });
});
