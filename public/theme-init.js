// Applies saved appearance settings before the app loads, so pages don't flash the dark theme.
// Mirrors applySettingsToElement in src/game/settings.js; keep the two in step.
(function () {
  try {
    var s = JSON.parse(localStorage.getItem('biomedle:v2:settings') || '{}');
    var el = document.documentElement;
    el.dataset.theme = s.theme === 'light' ? 'light' : 'dark';
    el.dataset.contrast = s.highContrast === true ? 'high' : 'normal';
    el.dataset.cb = s.colorblind === true ? 'on' : 'off';
    // Hard mode accents: same as HARD_ACCENTS in src/game/settings.js (settings.test.js checks they match).
    var accents = {"desert":"#fa647f","mangroves":"#ea2eb9","mediterranean":"#ffa77f","tropGrass":"#fba141","montane":"#c98d68","temperateGrass":"#f6fc38","dry":"#99c726","temperateConifer":"#92ba71","temperateBroadleaf":"#569238","moist":"#7b8b5c","tropConifer":"#3d9577","flooded":"#5993b9","tundra":"#578aba","boreal":"#e2c7fa"};
    var id = s.hardAccent === undefined ? 'desert' : s.hardAccent;
    var accent = accents[id];
    el.dataset.hard = s.hardMode === true && accent ? 'on' : 'off';
    if (accent) el.style.setProperty('--hard-accent', accent);
  } catch (e) {
    // No storage: keep the default dark theme.
  }
})();
