import { readFileSync } from 'fs';
import { resolve } from 'path';
import { DEFAULT_SETTINGS, HARD_ACCENTS, SETTINGS_KEY, applySettingsToElement, loadSettings, saveSettings } from './settings';
import { BIOME_COLORS, BIOME_COLORS_CB, BIOME_COLORS_CB_DARK, biomeColor, mapColor, setPalette } from './biomes';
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
    const next = { theme: 'light', colorblind: true, highContrast: true, quickMode: true, hardMode: true, hardAccent: 'tundra' };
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
    expect(el.dataset).toMatchObject({ theme: 'light', cb: 'on', contrast: 'normal', hard: 'off' });
  });
  test('hard mode turns on its colours unless the player keeps the original ones', () => {
    const el = document.createElement('html');
    applySettingsToElement(el, { ...DEFAULT_SETTINGS, hardMode: true });
    expect(el.dataset.hard).toBe('on');
    expect(el.style.getPropertyValue('--hard-accent')).toBe('#fa647f');
    applySettingsToElement(el, { ...DEFAULT_SETTINGS, hardMode: true, hardAccent: 'tundra' });
    expect(el.style.getPropertyValue('--hard-accent')).toBe('#578aba');
    expect(el.style.getPropertyValue('--hard-accent-light')).toBe('#3f6c97');
    applySettingsToElement(el, { ...DEFAULT_SETTINGS, hardMode: true, hardAccent: 'original' });
    expect(el.dataset.hard).toBe('off');
    applySettingsToElement(el, { ...DEFAULT_SETTINGS, hardMode: false });
    expect(el.dataset.hard).toBe('off');
  });
  test('unknown hard mode colour falls back to desert pink', () => {
    expect(loadSettings(memory({ [SETTINGS_KEY]: '{"hardAccent":"plaid"}' })).hardAccent).toBe('desert');
  });
  test('hard mode accents: one per biome, readable on black and on white, copied exactly into theme-init.js', () => {
    const biomes = Object.keys(BIOME_COLORS).filter((b) => b !== 'N/A');
    expect(HARD_ACCENTS.map((a) => a.biome).sort()).toEqual(biomes.sort());
    HARD_ACCENTS.forEach((a) => expect(a.swatch).toBe(BIOME_COLORS[a.biome]));
    const lum = (hex) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const surface2 = lum('#1c1c1c');
    HARD_ACCENTS.forEach((a) => expect((lum(a.accent) + 0.05) / (surface2 + 0.05)).toBeGreaterThanOrEqual(4.5));
    const onAccent = lum('#0b0b0b'); // --on-accent: button text on the accent itself
    HARD_ACCENTS.forEach((a) => expect((lum(a.accent) + 0.05) / (onAccent + 0.05)).toBeGreaterThanOrEqual(4.5));
    const lightSurface2 = lum('#ebebeb');
    HARD_ACCENTS.forEach((a) => expect((lightSurface2 + 0.05) / (lum(a.light) + 0.05)).toBeGreaterThanOrEqual(4.5));
    const init = readFileSync(resolve(__dirname, '../../public/theme-init.js'), 'utf8');
    const table = JSON.parse(init.match(/var accents = (\{.*?\});/)[1]);
    expect(table).toEqual(Object.fromEntries(HARD_ACCENTS.map((a) => [a.id, a.accent])));
    const lightTable = JSON.parse(init.match(/var lightAccents = (\{.*?\});/)[1]);
    expect(lightTable).toEqual(Object.fromEntries(HARD_ACCENTS.map((a) => [a.id, a.light])));
  });
});

describe('colourblind palette', () => {
  afterEach(() => setPalette({}));
  test('switches chart colours but map matching keeps the RESOLVE colours', () => {
    expect(biomeColor('Tundra')).toBe(BIOME_COLORS.Tundra);
    setPalette({ colorblind: true });
    expect(biomeColor('Tundra')).toBe(BIOME_COLORS_CB_DARK.Tundra);
    expect(mapColor('Tundra')).toBe(BIOME_COLORS.Tundra);
  });
  test('covers every biome with a distinct colour', () => {
    for (const palette of [BIOME_COLORS_CB, BIOME_COLORS_CB_DARK]) {
      expect(Object.keys(palette).sort()).toEqual(Object.keys(BIOME_COLORS).sort());
      expect(new Set(Object.values(palette)).size).toBe(Object.keys(palette).length);
    }
  });
  test('recolorPixels repaints map pixels in the colourblind colours and keeps alpha', () => {
    setPalette({ colorblind: true });
    const palette = paletteFor({ Tundra: 0.5, 'Deserts & Xeric Shrublands': 0.5 });
    // a lossy tundra-blue pixel (half transparent) and a fully transparent one
    const px = new Uint8ClampedArray([80, 128, 180, 128, 0, 0, 0, 0]);
    recolorPixels(px, palette);
    expect(Array.from(px)).toEqual([0x78, 0xad, 0xea, 128, 0, 0, 0, 0]);
  });
});
