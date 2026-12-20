// Calls to the Biomedle country API (API Gateway -> Lambda -> DynamoDB).
//
// Set at build time (see .env.example):
//   REACT_APP_API_BASE_URL  base URL of the API, without a trailing slash
//   REACT_APP_API_KEY       optional API Gateway key, sent as x-api-key.
//                           Anything in a browser bundle is public, so a key
//                           only limits casual abuse; use throttling for real limits.

const DEFAULT_BASE_URL = 'https://7bwp04kcs8.execute-api.us-west-2.amazonaws.com/prod';

export const API_BASE_URL = (process.env.REACT_APP_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
const API_KEY = process.env.REACT_APP_API_KEY;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getJson(path, fetchImpl = fetch) {
  const headers = {};
  if (API_KEY) headers['x-api-key'] = API_KEY;
  let response;
  try {
    response = await fetchImpl(`${API_BASE_URL}${path}`, { method: 'GET', headers });
  } catch (e) {
    throw new ApiError('Could not reach the game server.', 0);
  }
  if (!response.ok) {
    throw new ApiError(`The game server answered ${response.status}.`, response.status);
  }
  return response.json();
}

// Returns the DynamoDB item for a country, or null when the country has no data.
export async function fetchCountryData(dbKey, fetchImpl) {
  const body = await getJson(`/country/data?countryName=${encodeURIComponent(dbKey)}`, fetchImpl);
  return body && body.Item ? body.Item : null;
}

// Returns a data: URL for the country's biome map, or null when there is none.
export async function fetchCountryImage(dbKey, fetchImpl) {
  const body = await getJson(`/country/image?countryName=${encodeURIComponent(dbKey)}`, fetchImpl);
  return body && body.image ? `data:image/png;base64,${body.image}` : null;
}
