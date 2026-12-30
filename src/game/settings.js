// Player settings, kept in localStorage and mirrored onto <html> as data attributes so CSS can theme
// every page. public/theme-init.js applies the same attributes before the app loads, so a light-mode
// player doesn't see a dark flash; keep the two in step.
export const SETTINGS_KEY = 'biomedle:v2:settings';

export const DEFAULT_SETTINGS = Object.freeze({
  theme: 'dark', // 'dark' | 'light'
  colorblind: false,
  highContrast: false,
  quickMode: false, // skip the sand animation after a guess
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

/** Sets data-theme, data-contrast and data-cb on the element (normally <html>). */
export function applySettingsToElement(el, settings) {
  if (!el) return;
  el.dataset.theme = settings.theme;
  el.dataset.contrast = settings.highContrast ? 'high' : 'normal';
  el.dataset.cb = settings.colorblind ? 'on' : 'off';
}
