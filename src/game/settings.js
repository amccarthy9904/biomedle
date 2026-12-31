// Player settings, kept in localStorage and mirrored onto <html> as data attributes so CSS can theme
// every page. public/theme-init.js applies the same attributes before the app loads, so a light-mode
// player doesn't see a dark flash; keep the two in step.
export const SETTINGS_KEY = 'biomedle:v2:settings';

// Hard mode accent colours: one per biome (swatch = the biome colour). The dark hard theme is black, so the darker
// biome colours are lightened to `accent` until text in them reads at 4.5:1 or more on its cards. The light hard
// theme is white, so the lighter biome colours are darkened to `light` until they read at 4.5:1 on its cards.
// 'original' keeps the normal colour scheme. public/theme-init.js copies the accents; keep the two in step.
export const HARD_ACCENTS = [
  { id: 'desert', biome: 'Deserts & Xeric Shrublands', swatch: '#FA647F', accent: '#fa647f', light: '#ad4558' },
  { id: 'mangroves', biome: 'Mangroves', swatch: '#E600AA', accent: '#ea2eb9', light: '#c60092' },
  { id: 'mediterranean', biome: 'Mediterranean Forests, Woodlands & Scrub', swatch: '#FFA77F', accent: '#ffa77f', light: '#8c5c46' },
  { id: 'tropGrass', biome: 'Tropical & Subtropical Grasslands, Savannas & Shrublands', swatch: '#FBA141', accent: '#fba141', light: '#925d26' },
  { id: 'montane', biome: 'Montane Grasslands & Shrublands', swatch: '#C98D68', accent: '#c98d68', light: '#896047' },
  { id: 'temperateGrass', biome: 'Temperate Grasslands, Savannas & Shrublands', swatch: '#F6FC38', accent: '#f6fc38', light: '#6a6c18' },
  { id: 'dry', biome: 'Tropical & Subtropical Dry Broadleaf Forests', swatch: '#99C726', accent: '#99c726', light: '#577116' },
  { id: 'temperateConifer', biome: 'Temperate Conifer Forests', swatch: '#92BA71', accent: '#92ba71', light: '#587044' },
  { id: 'temperateBroadleaf', biome: 'Temperate Broadleaf & Mixed Forests', swatch: '#267300', accent: '#569238', light: '#267300' },
  { id: 'moist', biome: 'Tropical & Subtropical Moist Broadleaf Forests', swatch: '#304A00', accent: '#7b8b5c', light: '#304a00' },
  { id: 'tropConifer', biome: 'Tropical & Subtropical Coniferous Forests', swatch: '#00734C', accent: '#3d9577', light: '#00734c' },
  { id: 'flooded', biome: 'Flooded Grasslands & Savannas', swatch: '#5993B9', accent: '#5993b9', light: '#426d89' },
  { id: 'tundra', biome: 'Tundra', swatch: '#4C82B6', accent: '#578aba', light: '#3f6c97' },
  { id: 'boreal', biome: 'Boreal Forests/Taiga', swatch: '#E2C7FA', accent: '#e2c7fa', light: '#71647d' },
];
export const HARD_ORIGINAL = 'original';
const HARD_ACCENT_IDS = new Set([HARD_ORIGINAL, ...HARD_ACCENTS.map((a) => a.id)]);

export const DEFAULT_SETTINGS = Object.freeze({
  theme: 'dark', // 'dark' | 'light'
  colorblind: false,
  highContrast: false,
  quickMode: false, // skip the sand animation after a guess
  hardMode: false, // play the hard daily puzzle: its own country, no size hints, 6 guesses
  hardAccent: 'desert', // hard mode theme: black with this biome's colour, or 'original' for the normal scheme
});

/** Settings from storage, falling back to the defaults for anything missing or malformed. */
export function loadSettings(storage) {
  try {
    const raw = JSON.parse(storage.getItem(SETTINGS_KEY) || '{}');
    return {
      theme: raw.theme === 'light' ? 'light' : 'dark',
      colorblind: raw.colorblind === true,
      highContrast: raw.highContrast === true,
      quickMode: raw.quickMode === true,
      hardMode: raw.hardMode === true,
      hardAccent: HARD_ACCENT_IDS.has(raw.hardAccent) ? raw.hardAccent : DEFAULT_SETTINGS.hardAccent,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage, settings) {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage full or blocked: the setting still applies for this visit.
  }
}

/** Sets data-theme, data-contrast, data-cb and data-hard on the element (normally <html>). */
export function applySettingsToElement(el, settings) {
  if (!el) return;
  el.dataset.theme = settings.theme;
  el.dataset.contrast = settings.highContrast ? 'high' : 'normal';
  el.dataset.cb = settings.colorblind ? 'on' : 'off';
  const accent = HARD_ACCENTS.find((a) => a.id === settings.hardAccent);
  el.dataset.hard = settings.hardMode && accent ? 'on' : 'off';
  if (accent && el.style) {
    el.style.setProperty('--hard-accent', accent.accent);
    el.style.setProperty('--hard-accent-light', accent.light);
  }
}
