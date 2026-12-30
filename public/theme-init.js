// Applies saved appearance settings before the app loads, so pages don't flash the dark theme.
// Mirrors applySettingsToElement in src/game/settings.js; keep the two in step.
(function () {
  try {
    var s = JSON.parse(localStorage.getItem('biomedle:v2:settings') || '{}');
    var el = document.documentElement;
    el.dataset.theme = s.theme === 'light' ? 'light' : 'dark';
    el.dataset.contrast = s.highContrast === true ? 'high' : 'normal';
    el.dataset.cb = s.colorblind === true ? 'on' : 'off';
  } catch (e) {
    // No storage: keep the default dark theme.
  }
})();
