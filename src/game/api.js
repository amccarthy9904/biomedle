// Country data and biome map images, served as static files.
// - Biome shares and areas ship inside the bundle (countryData.json, written by
//   biomedle_data/regen_countries.py export-json), so they need no request.
// - Map images (transparent WebP) come from the biomedle-images S3 bucket through CloudFront.
import COUNTRY_DATA from './countryData.json';

const DEFAULT_IMAGE_BASE = 'https://d1ff8d0pbal9ws.cloudfront.net';
export const IMAGE_BASE = import.meta.env.VITE_IMAGE_BASE || DEFAULT_IMAGE_BASE;

export class ApiError extends Error {}

/** Shape a raw item ({ total_area in m^2, eco_data: { biome: share } }) into what the UI uses. */
export function toCountryData(key, item) {
  if (!item || !item.eco_data) throw new ApiError(`no data for ${key}`);
  const biomes = {};
  for (const [name, share] of Object.entries(item.eco_data)) {
    if (share > 0) biomes[name] = share;
  }
  return {
    key,
    areaKm2: item.total_area / 1e6,   // unrounded: formatArea shows 3 significant figures (Nauru 21.8)
    biomes,
  };
}

/** True if the bundle has data for this country key. */
export function hasCountryData(key, data = COUNTRY_DATA) {
  return Object.prototype.hasOwnProperty.call(data, key);
}

/** { key, areaKm2, biomes: { [biome]: share 0-1 } }. Rejects with ApiError if the key has no data. */
export function fetchCountryData(key, data = COUNTRY_DATA) {
  try {
    return Promise.resolve(toCountryData(key, hasCountryData(key, data) ? data[key] : undefined));
  } catch (err) {
    return Promise.reject(err);
  }
}

/** URL of the country's biome map. */
export function countryImageUrl(key) {
  return `${IMAGE_BASE}/${encodeURIComponent(key)}.webp`;
}

/** Resolves with the map URL once the image has loaded, so the UI can show an error instead of a broken image. */
export function fetchCountryImage(key, { ImageImpl = window.Image } = {}) {
  const url = countryImageUrl(key);
  return new Promise((resolve, reject) => {
    const img = new ImageImpl();
    img.onload = () => resolve(url);
    img.onerror = () => reject(new ApiError(`map failed to load for ${key}`));
    img.src = url;
  });
}
