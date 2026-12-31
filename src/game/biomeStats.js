// Facts about each biome computed from the game's own country data (196 countries), for the biome guide pages.
// Counts only: no lists of countries, so the pages can't be used to narrow down a puzzle (owner's choice).
import COUNTRY_DATA from './countryData.json';

const entries = Object.values(COUNTRY_DATA);
const totalLand = entries.reduce((sum, c) => sum + c.total_area, 0);

/**
 * { worldShare, areaKm2, countriesWith, countriesMain } for a biome data key ('Tundra', 'N/A', …).
 * worldShare: share of all land in the 196 countries. countriesWith: countries with at least 1% of it.
 * countriesMain: countries where it is the largest biome.
 */
export function biomeStats(name, data = COUNTRY_DATA) {
  const list = data === COUNTRY_DATA ? entries : Object.values(data);
  const land = data === COUNTRY_DATA ? totalLand : list.reduce((s, c) => s + c.total_area, 0);
  let area = 0;
  let countriesWith = 0;
  let countriesMain = 0;
  for (const c of list) {
    const share = c.eco_data[name] || 0;
    area += share * c.total_area;
    if (share >= 0.01) countriesWith += 1;
    const top = Object.entries(c.eco_data).reduce((b, e) => (!b || e[1] > b[1] ? e : b), null);
    if (top && top[0] === name) countriesMain += 1;
  }
  return { worldShare: land ? area / land : 0, areaKm2: area / 1e6, countriesWith, countriesMain };
}
