// Country data and image API (API Gateway 'countries', us-west-2).
// The API's authorizer only accepts Origin https://www.9904.io, so in development
// requests go to /api and src/setupProxy.js forwards them with that Origin.
const PROD_BASE = 'https://7bwp04kcs8.execute-api.us-west-2.amazonaws.com/prod';
const DEFAULT_BASE = process.env.NODE_ENV === 'development' ? '/api' : PROD_BASE;
export const API_BASE = process.env.REACT_APP_API_BASE || DEFAULT_BASE;

export class ApiError extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The Lambdas can time out on a cold start (3 s limit), so retry a couple of times.
async function getJson(path, { retries = 2, fetchImpl = fetch } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetchImpl(`${API_BASE}${path}`);
      if (!res.ok) throw new ApiError(`HTTP ${res.status}`);
      const body = await res.json();
      if (body && body.errorType) throw new ApiError(body.errorType);
      return body;
    } catch (err) {
      lastError = err;
      if (attempt < retries) await sleep(400 * (attempt + 1));
    }
  }
  throw lastError instanceof ApiError ? lastError : new ApiError(String(lastError));
}

/** Shape the raw DynamoDB item into what the UI uses. */
export function toCountryData(item) {
  if (!item || !item.eco_data) throw new ApiError('no data for country');
  const biomes = {};
  for (const [name, share] of Object.entries(item.eco_data)) {
    if (share > 0) biomes[name] = share;
  }
  return {
    key: item.country,
    areaKm2: item.total_area / 1e6,   // unrounded: formatArea shows 3 significant figures (Nauru 21.8)
    biomes,
  };
}

const dataCache = new Map();

/** { key, areaKm2, biomes: { [biome]: share 0-1 } }. Throws ApiError. */
export function fetchCountryData(key, opts) {
  if (!dataCache.has(key)) {
    const p = getJson(`/country/data?countryName=${encodeURIComponent(key)}`, opts).then((b) => toCountryData(b.Item));
    p.catch(() => dataCache.delete(key));
    dataCache.set(key, p);
  }
  return dataCache.get(key);
}

/** data: URL of the country's biome map. Throws ApiError. */
export async function fetchCountryImage(key, opts) {
  const body = await getJson(`/country/image?countryName=${encodeURIComponent(key)}`, opts);
  if (!body.image) throw new ApiError('no image for country');
  const mime = body.image.startsWith('iVBOR') ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${body.image}`;
}
