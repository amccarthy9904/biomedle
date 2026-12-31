// Applies saved appearance settings before the app loads, so pages don't flash the dark theme.
// Mirrors applySettingsToElement in src/game/settings.js; keep the two in step.
(function () {
  try {
    var s = JSON.parse(localStorage.getItem('biomedle:v2:settings') || '{}');
    var el = document.documentElement;
    el.dataset.theme = s.theme === 'light' ? 'light' : 'dark';
    el.dataset.contrast = s.highContrast === true ? 'high' : 'normal';
    el.dataset.cb = s.colorblind === true ? 'on' : 'off';
    // Hard mode accents: same as HARD_ACCENTS (accent, light) in src/game/settings.js (settings.test.js checks they match).
    var accents = {"desert":"#fa647f","mangroves":"#ea2eb9","mediterranean":"#ffa77f","tropGrass":"#fba141","montane":"#c98d68","temperateGrass":"#f6fc38","dry":"#99c726","temperateConifer":"#92ba71","temperateBroadleaf":"#569238","moist":"#7b8b5c","tropConifer":"#3d9577","flooded":"#5993b9","tundra":"#578aba","boreal":"#e2c7fa"};
    var lightAccents = {"desert":"#ad4558","mangroves":"#c60092","mediterranean":"#8c5c46","tropGrass":"#925d26","montane":"#896047","temperateGrass":"#6a6c18","dry":"#577116","temperateConifer":"#587044","temperateBroadleaf":"#267300","moist":"#304a00","tropConifer":"#00734c","flooded":"#426d89","tundra":"#3f6c97","boreal":"#71647d"};
    var id = s.hardAccent === undefined ? 'desert' : s.hardAccent;
    var accent = accents[id];
    el.dataset.hard = s.hardMode === true && accent ? 'on' : 'off';
    if (accent) {
      el.style.setProperty('--hard-accent', accent);
      el.style.setProperty('--hard-accent-light', lightAccents[id]);
    }
  } catch (e) {
    // No storage: keep the default dark theme.
  }
})();
