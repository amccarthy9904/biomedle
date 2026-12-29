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

export const biomeColor = (name) => BIOME_COLORS[name] || '#9AA39C';

// What players see. The data keeps RESOLVE's key 'N/A' for its "Rock and Ice" ecoregion (glaciers,
// ice caps and bare high mountains), so it is renamed only on screen.
const BIOME_LABELS = { 'N/A': 'Rock and ice' };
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
