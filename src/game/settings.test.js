import { DEFAULT_SETTINGS, SETTINGS_KEY, applySettingsToElement, loadSettings, saveSettings } from './settings';
import { BIOME_COLORS, BIOME_COLORS_CB, biomeColor, mapColor, setColorblindPalette } from './biomes';
import { paletteFor, recolorPixels } from './sand';

const memory = (init = {}) => {
  const m = { ...init };
  return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m };
};

describe('settings storage', () => {
  test('defaults when nothing is saved', () => {
    expect(loadSettings(memory())).toEqual(DEFAULT_SETTINGS);
  });
  test('round-trips saved settings', () => {
    const s = memory();
    const next = { theme: 'light', colorblind: true, highContrast: true, quickMode: true };
    saveSettings(s, next);
    expect(loadSettings(s)).toEqual(next);
  });
  test('ignores malformed values', () => {
    expect(loadSettings(memory({ [SETTINGS_KEY]: '{"theme":"neon","quickMode":"yes"}' }))).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings(memory({ [SETTINGS_KEY]: 'not json' }))).toEqual(DEFAULT_SETTINGS);
  });
  test('sets data attributes for the CSS themes', () => {
    const el = document.createElement('html');
    applySettingsToElement(el, { theme: 'light', colorblind: true, highContrast: false, quickMode: false });
    expect(el.dataset).toMatchObject({ theme: 'light', cb: 'on', contrast: 'normal' });
  });
});

describe('colourblind palette', () => {
  afterEach(() => setColorblindPalette(false));
  test('switches chart colours but map matching keeps the RESOLVE colours', () => {
    expect(biomeColor('Tundra')).toBe(BIOME_COLORS.Tundra);
    setColorblindPalette(true);
    expect(biomeColor('Tundra')).toBe(BIOME_COLORS_CB.Tundra);
    expect(mapColor('Tundra')).toBe(BIOME_COLORS.Tundra);
  });
  test('covers every biome with a distinct colour', () => {
    expect(Object.keys(BIOME_COLORS_CB).sort()).toEqual(Object.keys(BIOME_COLORS).sort());
    expect(new Set(Object.values(BIOME_COLORS_CB)).size).toBe(Object.keys(BIOME_COLORS_CB).length);
  });
  test('recolorPixels repaints map pixels in the colourblind colours and keeps alpha', () => {
    setColorblindPalette(true);
    const palette = paletteFor({ Tundra: 0.5, 'Deserts & Xeric Shrublands': 0.5 });
    // a lossy tundra-blue pixel (half transparent) and a fully transparent one
    const px = new Uint8ClampedArray([80, 128, 180, 128, 0, 0, 0, 0]);
    recolorPixels(px, palette);
    expect(Array.from(px)).toEqual([0x77, 0xaa, 0xdd, 128, 0, 0, 0, 0]);
  });
});
