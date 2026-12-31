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
// tritan vision: every pair of biomes that share a country stays at least 0.09 apart in OKLab
// (the RESOLVE colours drop to 0.015). Forests stay cool, dry biomes warm, cold biomes pale.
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

let colorblind = false;
/** Switch every chart, bar and recoloured map to the colourblind palette (set from Settings). */
export const setColorblindPalette = (on) => { colorblind = Boolean(on); };
export const isColorblindPalette = () => colorblind;

/** The colour a biome is drawn in, in the current palette. */
export const biomeColor = (name) => (colorblind ? BIOME_COLORS_CB : BIOME_COLORS)[name] || '#9AA39C';
/** The RESOLVE colour, as it appears in the map images (for matching map pixels). */
export const mapColor = (name) => BIOME_COLORS[name] || '#9AA39C';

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
