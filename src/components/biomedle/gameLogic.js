// Pure game logic for Biomedle, kept out of React so it can be tested.

import seedrandom from 'seedrandom';
import { ANSWER_POOL, BIOME_COLORS, COUNTRIES } from './countries';

export const GUESS_LIMIT = 10;
export const STORAGE_KEY = 'BIOMEDLE_GAME';

// Fixed seed for the answer schedule. Changing it changes every future answer.
const SCHEDULE_SEED = 'biomedle-schedule-v1';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const COUNTRY_BY_KEY = new Map(COUNTRIES.map((c) => [c.key, c]));
const COUNTRY_BY_NAME = new Map(COUNTRIES.map((c) => [c.name.toLowerCase(), c]));

// "YYYY-MM-DD" for the given date in UTC. Everyone gets the same puzzle per UTC day.
export function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

// Whole days since 1970-01-01 (UTC).
export function dayNumber(date = new Date()) {
  return Math.floor(date.getTime() / MS_PER_DAY);
}

// Deterministic Fisher-Yates shuffle.
export function shuffled(items, seed) {
  const rng = seedrandom(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The answer for a day. Walks through a shuffled copy of the pool, so no
// country repeats until every country in the pool has been used. Each pass
// through the pool uses a different shuffle.
export function getDailyCountry(date = new Date(), pool = ANSWER_POOL) {
  const day = dayNumber(date);
  const cycle = Math.floor(day / pool.length);
  const order = shuffled(pool, `${SCHEDULE_SEED}-${cycle}`);
  return COUNTRY_BY_KEY.get(order[day % pool.length]) || { key: order[day % pool.length] };
}

// Turns what the player typed into a country, or null if it is not one.
export function findCountry(input) {
  if (typeof input !== 'string') return null;
  const text = input.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!text) return null;
  return COUNTRY_BY_NAME.get(text) || COUNTRY_BY_KEY.get(text) || null;
}

// Up to `limit` country names containing the typed text.
export function suggestCountries(input, limit = 5) {
  const text = (input || '').trim().toLowerCase();
  if (!text) return [];
  return COUNTRIES.filter((c) => c.name.toLowerCase().includes(text))
    .slice(0, limit)
    .map((c) => c.name);
}

// Converts an API item into Chart.js data. Returns null when the item is unusable.
export function toChartData(item, displayName) {
  if (!item || typeof item !== 'object' || !item.eco_data) return null;
  const labels = [];
  const values = [];
  const colors = [];
  Object.entries(item.eco_data).forEach(([biome, share]) => {
    labels.push(biome);
    values.push(Number(share));
    colors.push(BIOME_COLORS[biome] || '#999999');
  });
  return {
    name: displayName || item.country,
    total_area: Math.round(Number(item.total_area) / 1000000),
    labels,
    datasets: [{ data: values, backgroundColor: colors, hoverBackgroundColor: colors }],
  };
}

export function newGame(date = new Date()) {
  return { date: dateKey(date), guesses: [], status: 'playing' };
}

// Adds a guess and works out the new status. Returns the same state object
// unchanged when the guess is not allowed (game over or repeated guess).
//   guess: { key, name, area, chart }
export function applyGuess(state, guess, answerKey, limit = GUESS_LIMIT) {
  if (state.status !== 'playing') return state;
  if (state.guesses.some((g) => g.key === guess.key)) return state;
  const guesses = [...state.guesses, guess];
  let status = 'playing';
  if (guess.key === answerKey) status = 'won';
  else if (guesses.length >= limit) status = 'lost';
  return { ...state, guesses, status };
}

// Loads today's saved game, or starts a new one when the save is from another day.
export function loadGame(storage, date = new Date()) {
  const today = dateKey(date);
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    if (saved && saved.date === today && Array.isArray(saved.guesses)) return saved;
  } catch (e) {
    // Bad or missing save: start fresh.
  }
  return newGame(date);
}

export function saveGame(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Storage full or blocked (private mode): the game still works, it just won't persist.
  }
}
