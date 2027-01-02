// RESOLVE Ecoregions 2017 biome colours, matching the map images.
export const BIOME_COLORS = {
  'Tropical & Subtropical Moist Broadleaf Forests': '#304A00',
  'Tropical & Subtropical Dry Broadleaf Forests': '#99C726',
  'Tropical & Subtropical Coniferous Forests': '#00734C',
  'Temperate Broadleaf & Mixed Forests': '#267300',
  'Temperate Conifer Forests': '#92BA71',
  'Boreal Forests/Taiga': '#E2C7FA',
  'Tropical & Subtropical Grasslands, Savannas & Shrublands': '#FBA141',
  'Temperate Grasslands, Savannas & Shrublands': '#F6FC38',
  'Flooded Grasslands & Savannas': '#5993B9',
  'Montane Grasslands & Shrublands': '#C98D68',
  Tundra: '#4C82B6',
  'Mediterranean Forests, Woodlands & Scrub': '#FFA77F',
  'Deserts & Xeric Shrublands': '#FA647F',
  Mangroves: '#E600AA',
  'N/A': '#9AA39C',
};

// Colourblind palette (Paul Tol and Okabe-Ito colours). Chosen by simulating protan, deutan and
// tritan vision. Forests stay cool, dry biomes warm, cold biomes pale. Used in the light theme. Weakest pair:
// tropical dry and temperate broadleaf forests, 0.028 apart in OKLab.
export const BIOME_COLORS_CB = {
  'Tropical & Subtropical Moist Broadleaf Forests': '#66CCEE',
  'Tropical & Subtropical Dry Broadleaf Forests': '#4477AA',
  'Tropical & Subtropical Coniferous Forests': '#999933',
  'Temperate Broadleaf & Mixed Forests': '#0072B2',
  'Temperate Conifer Forests': '#004488',
  'Boreal Forests/Taiga': '#99DDFF',
  'Tropical & Subtropical Grasslands, Savannas & Shrublands': '#BBCC33',
  'Temperate Grasslands, Savannas & Shrublands': '#D55E00',
  'Flooded Grasslands & Savannas': '#332288',
  'Montane Grasslands & Shrublands': '#994455',
  Tundra: '#77AADD',
  'Mediterranean Forests, Woodlands & Scrub': '#FFAABB',
  'Deserts & Xeric Shrublands': '#EEDD88',
  Mangroves: '#882255',
  'N/A': '#6699CC',
};

// The dark theme draws the three darkest biomes in lighter greens: on its cards the map colours had a contrast of
// only 1.7 to 2.8, these have at least 3 on every dark background (biomes.test.js checks).
export const BIOME_COLORS_DARK = {
  ...BIOME_COLORS,
  'Tropical & Subtropical Moist Broadleaf Forests': '#6E8120',
  'Temperate Broadleaf & Mixed Forests': '#2FA32B',
  'Tropical & Subtropical Coniferous Forests': '#00A083',
};

// Colourblind palette for the dark theme, where six of the colours above are too dark (contrast 1.1 to 2.9). These have
// at least 3 on every dark background, and biomes that each cover 1% or more of the same country stay at least 0.085
// apart in OKLab in normal, protan, deutan and tritan vision (biomes.test.js checks both).
export const BIOME_COLORS_CB_DARK = {
  'Tropical & Subtropical Moist Broadleaf Forests': '#66CCEE',
  'Tropical & Subtropical Dry Broadleaf Forests': '#8089A4',
  'Tropical & Subtropical Coniferous Forests': '#B59F61',
  'Temperate Broadleaf & Mixed Forests': '#2D79CA',
  'Temperate Conifer Forests': '#737593',
  'Boreal Forests/Taiga': '#99DFFF',
  'Tropical & Subtropical Grasslands, Savannas & Shrublands': '#BBCC33',
  'Temperate Grasslands, Savannas & Shrublands': '#E96E0A',
  'Flooded Grasslands & Savannas': '#0090FF',
  'Montane Grasslands & Shrublands': '#C8530A',
  Tundra: '#78ADEA',
  'Mediterranean Forests, Woodlands & Scrub': '#FFA2A5',
  'Deserts & Xeric Shrublands': '#F1DF89',
  Mangroves: '#A06963',
  'N/A': '#6D99CE',
};

let colorblind = false;
let light = false;
/** Choose the palette for every chart, bar and repainted map from the player's settings. */
export const setPalette = (settings) => {
  colorblind = Boolean(settings.colorblind);
  light = settings.theme === 'light';
};
const themePalette = () => (light ? BIOME_COLORS : BIOME_COLORS_DARK);
const colorblindPalette = () => (light ? BIOME_COLORS_CB : BIOME_COLORS_CB_DARK);

/** The colour a biome is drawn in, in the current palette. */
export const biomeColor = (name) => (colorblind ? colorblindPalette() : themePalette())[name] || '#9AA39C';
/** The theme's colour for a biome, without the colourblind palette: swatches on the biome pages. */
export const pageColor = (name) => themePalette()[name] || '#9AA39C';
/** The RESOLVE colour, as it appears in the map images (for matching map pixels). */
export const mapColor = (name) => BIOME_COLORS[name] || '#9AA39C';
/** Whether a map of these biomes must be repainted to match the charts in the current palette. */
export const needsRepaint = (biomes) => Object.keys(biomes).some((name) => biomeColor(name) !== mapColor(name));

// Full names, for the About and biome guide pages; the game itself shows biomeShort (biomeInfo.js).
// The data keeps RESOLVE's key 'N/A' for its "Rock and Ice" ecoregion (glaciers, ice caps and bare
// high mountains), so it is renamed only on screen.
const BIOME_LABELS = { 'N/A': 'Rock and Ice' };
export const biomeLabel = (name) => BIOME_LABELS[name] || name;

/** Biomes sorted by share, largest first: [[name, share], ...] */
export const sortedBiomes = (biomes) => Object.entries(biomes).sort((a, b) => b[1] - a[1]);

export const formatShare = (share) => {
  const pct = share * 100;
  if (pct > 0 && pct < 1) return '<1%';
  return `${Math.round(pct)}%`;
};

/** Area rounded to 3 significant figures: 9,824,608 -> "9,820,000 km²", 21.8 -> "21.8 km²". */
export const formatArea = (km2) =>
  `${Number(Number(km2).toPrecision(3)).toLocaleString('en-US', { maximumFractionDigits: 2 })} km²`;
