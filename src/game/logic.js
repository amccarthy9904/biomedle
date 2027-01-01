// Pure game logic: no React, no network. Everything here is unit-tested in logic.test.js.
import seedrandom from 'seedrandom';

export const GUESS_LIMIT = 10;
// Hard mode is a second daily puzzle: its own country, fewer guesses, and its own saved games
// and stats. Games played in it carry hard: true.
export const HARD_GUESS_LIMIT = 6;

export const limitFor = (hard) => (hard ? HARD_GUESS_LIMIT : GUESS_LIMIT);
// Puzzle #1 is this date.
export const EPOCH = '2024-01-01';
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * A Date's UTC calendar date as 'YYYY-MM-DD'. For arithmetic on date keys, which are treated as UTC midnights so
 * every day is 24 hours long. For the current puzzle day use todayKey.
 */
export function dateKey(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const EASTERN = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
});

/** The puzzle day as 'YYYY-MM-DD'. It changes at midnight US Eastern time, for everyone. */
export function todayKey(now = new Date()) {
  const p = Object.fromEntries(EASTERN.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** 1-based puzzle number for a 'YYYY-MM-DD' key (EPOCH is #1). */
export function puzzleNumber(key) {
  return Math.round((Date.parse(`${key}T00:00:00Z`) - Date.parse(`${EPOCH}T00:00:00Z`)) / DAY_MS) + 1;
}

/** Milliseconds until the next midnight Eastern time: 04:00 UTC in summer (EDT), 05:00 UTC in winter (EST). */
export function msUntilNextPuzzle(now = new Date()) {
  const tomorrow = Date.parse(`${todayKey(now)}T00:00:00Z`) + DAY_MS;
  const summer = tomorrow + 4 * HOUR_MS;
  const next = todayKey(new Date(summer)) === dateKey(new Date(tomorrow)) ? summer : tomorrow + 5 * HOUR_MS;
  return next - now.getTime();
}

/** Deterministic Fisher-Yates shuffle. */
export function seededShuffle(items, seed) {
  const rng = seedrandom(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Countries added after launch, with the first day each can be the answer. The day must start a new cycle of the pool
 * as it was before, so every earlier answer (archive, saved games) stays the same and nothing repeats early.
 * If a country ships after its day here, move the day to the next cycle start.
 */
export const JOINS = { kosovo: '2027-03-22' };

/** The pool, cycle number and position in it for a day. */
function slotFor(key, pool) {
  const n = puzzleNumber(key) - 1;
  const all = [...pool].sort();
  const before = all.filter((k) => !Object.hasOwn(JOINS, k));
  const at = (sorted, day, firstCycle) => ({
    sorted,
    cycle: firstCycle + Math.floor(day / sorted.length),
    i: ((day % sorted.length) + sorted.length) % sorted.length,
  });
  if (before.length === all.length || !before.length) return at(all, n, 0);
  const start = puzzleNumber(JOINS[all.find((k) => Object.hasOwn(JOINS, k))]) - 1;
  return n < start ? at(before, n, 0) : at(all, n - start, Math.ceil(start / before.length));
}

/**
 * Answer for a day. The pool is shuffled once with a fixed seed and walked one per day,
 * so no country repeats until the whole pool has been used; each later cycle reshuffles.
 */
export function answerForDate(key, pool) {
  if (!pool.length) throw new Error('empty answer pool');
  const { sorted, cycle, i } = slotFor(key, pool);
  return seededShuffle(sorted, `biomedle-cycle-${cycle}`)[i];
}

/**
 * Hard mode answer for a day: a separate seeded walk through the pool, never the same country as that day's
 * normal answer (on a clash it takes the next country in the hard order).
 */
export function hardAnswerForDate(key, pool) {
  if (!pool.length) throw new Error('empty answer pool');
  const { sorted, cycle, i } = slotFor(key, pool);
  const order = seededShuffle(sorted, `biomedle-hard-cycle-${cycle}`);
  const pick = order[i];
  if (sorted.length < 2 || pick !== answerForDate(key, pool)) return pick;
  return order[(i + 1) % sorted.length];
}

/** The day's answer for a mode. */
export const answerFor = (key, pool, hard = false) => (hard ? hardAnswerForDate(key, pool) : answerForDate(key, pool));

/** True for a real calendar date written as YYYY-MM-DD (rejects 2024-02-30 etc.). */
export function isValidDateKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const t = Date.parse(`${key}T00:00:00Z`);
  return !Number.isNaN(t) && dateKey(new Date(t)) === key;
}

/** Lowercase, strip accents and punctuation, collapse spaces. */
export function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** normalize, minus a leading "the", with "st" written out: "The Gambia" -> "gambia", "St. Lucia" -> "saint lucia". */
const canonical = (text) => normalize(text).replace(/^the /, '').replace(/\bst\b/g, 'saint');

/** Resolve free text to a country key, matching names and aliases; null if none. */
export function resolveGuess(text, countries) {
  // Compare without spaces so "cote d ivoire", "cote divoire" and "Côte d'Ivoire" all match.
  const compact = (s) => canonical(s).replace(/ /g, '');
  const q = compact(text);
  if (!q) return null;
  for (const c of countries) {
    if ([c.key, c.name, ...c.aliases].some((n) => compact(n) === q)) return c.key;
  }
  return null;
}

/** Up to `limit` suggestions: whole-name matches first, then prefixes, then words, then substrings. */
export function suggest(text, countries, limit = 6, exclude = []) {
  const q = canonical(text);
  if (!q) return [];
  const skip = new Set(exclude);
  const scored = [];
  for (const c of countries) {
    if (skip.has(c.key)) continue;
    const names = [c.name, ...c.aliases].map(canonical);
    let score = -1;
    if (names.includes(q)) score = 0;
    else if (names.some((n) => n.startsWith(q))) score = 1;
    else if (names.some((n) => n.split(' ').some((w) => w.startsWith(q)))) score = 2;
    else if (names.some((n) => n.includes(q))) score = 3;
    if (score >= 0) scored.push([score, c]);
  }
  scored.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name));
  return scored.slice(0, limit).map(([, c]) => c);
}

/**
 * Biome similarity, 0-100: the share of land area the two biome mixes have in common
 * (sum over biomes of the smaller share).
 */
export function similarity(biomesA, biomesB) {
  let overlap = 0;
  for (const [name, share] of Object.entries(biomesA)) {
    overlap += Math.min(share, biomesB[name] || 0);
  }
  return Math.round(Math.min(1, overlap) * 100);
}

/** 'bigger' if the answer is larger than the guess, 'smaller', or 'same' (within 5%). */
export function areaHint(guessArea, answerArea) {
  if (!guessArea || !answerArea) return 'same';
  const ratio = answerArea / guessArea;
  if (ratio > 1.05) return 'bigger';
  if (ratio < 0.95) return 'smaller';
  return 'same';
}

/**
 * How the mystery country's area compares with the guess, for the sand animation.
 * { dir: 'bigger' | 'smaller' | 'same', pct, times }: pct is the whole-number percentage difference
 * (smaller tops out at 99), and times is set (one decimal under 100) when the answer is 10× or more
 * the guess, where a percentage stops being readable. 'same' follows areaHint's 5% band.
 */
export function sizeDiff(guessArea, answerArea) {
  const dir = areaHint(guessArea, answerArea);
  if (dir === 'same') return { dir, pct: 0, times: null };
  const ratio = answerArea / guessArea;
  if (dir === 'smaller') return { dir, pct: Math.min(99, Math.max(5, Math.round((1 - ratio) * 100))), times: null };
  const pct = Math.max(5, Math.round((ratio - 1) * 100));
  if (ratio < 10) return { dir, pct, times: null };
  const times = ratio < 100 ? Math.round(ratio * 10) / 10 : Math.round(ratio);
  return { dir, pct, times };
}

/** "45% smaller", "120% bigger", "12.5× bigger", "about the same size". */
export function sizeDiffText({ dir, pct, times }) {
  if (dir === 'same') return 'about the same size';
  if (times) return `${times.toLocaleString('en-US')}× bigger`;
  return `${pct}% ${dir}`;
}

export function newGame(key, answer) {
  return answer ? { date: key, answer, guesses: [], status: 'playing' } : { date: key, guesses: [], status: 'playing' };
}

/**
 * Apply a guess. Returns the same object when the guess is ignored
 * (game over, duplicate, or empty), so callers can detect a no-op with ===.
 */
export function applyGuess(game, guessKey, answerKey, limit = GUESS_LIMIT) {
  if (game.status !== 'playing' || !guessKey || game.guesses.includes(guessKey)) return game;
  const guesses = [...game.guesses, guessKey];
  let status = 'playing';
  if (guessKey === answerKey) status = 'won';
  else if (guesses.length >= limit) status = 'lost';
  return { ...game, guesses, status };
}

export function emptyStats() {
  return { played: 0, wins: 0, currentStreak: 0, maxStreak: 0, lastCompleted: null, lastWon: null, distribution: {} };
}

export function previousDay(key) {
  return dateKey(new Date(Date.parse(`${key}T00:00:00Z`) - DAY_MS));
}

/** Record a finished game in stats. Recording the same date twice is a no-op. */
export function recordResult(stats, game) {
  if (game.status === 'playing' || stats.lastCompleted === game.date) return stats;
  const won = game.status === 'won';
  const continues = stats.lastWon === previousDay(game.date);
  const currentStreak = won ? (continues ? stats.currentStreak + 1 : 1) : 0;
  const distribution = { ...stats.distribution };
  if (won) distribution[game.guesses.length] = (distribution[game.guesses.length] || 0) + 1;
  return {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    lastCompleted: game.date,
    lastWon: won ? game.date : stats.lastWon,
    distribution,
  };
}

/** Streak shown to the player: 0 if they missed a day since their last win. */
export function displayStreak(stats, today) {
  if (stats.lastWon === today || stats.lastWon === previousDay(today)) return stats.currentStreak;
  return 0;
}

export function scoreSquare(score, correct) {
  if (correct) return '█';
  if (score >= 67) return '▓';
  if (score >= 34) return '▒';
  return '░';
}

/** Spoiler-free share text. rows: [{ score, correct }] in guess order. */
export function shareText({ date, status, rows, limit = GUESS_LIMIT, archive = false, hard = false, url = 'https://www.9904.io/biomedle' }) {
  const tally = status === 'won' ? rows.length : 'X';
  const squares = rows.map((r) => scoreSquare(r.score, r.correct)).join('');
  const tags = [archive && 'archive', hard && 'hard mode'].filter(Boolean);
  const tag = tags.length ? ` (${tags.join(', ')})` : '';
  return `Biomedle #${puzzleNumber(date)}${tag} ${tally}/${limit}\n${squares}\n${url}`;
}

// ---- persistence (localStorage, injectable for tests) ----

const GAME_KEY = 'biomedle:v2:game';
const STATS_KEY = 'biomedle:v2:stats';
const HARD_GAME_KEY = 'biomedle:v2:hard:game';
const HARD_STATS_KEY = 'biomedle:v2:hard:stats';
const gameKey = (hard) => (hard ? HARD_GAME_KEY : GAME_KEY);
const statsKey = (hard) => (hard ? HARD_STATS_KEY : STATS_KEY);
const LEGACY_KEY = 'SCORES';

function read(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Today's saved game, or a new one. With `answer`, a saved game is kept only if it was played
 * against that answer (saves made before the answer was stored, or before the answer pool
 * changed, start fresh), so a finished game never reveals a different country.
 */
export function loadGame(storage, today, answer, { hard = false } = {}) {
  storage.removeItem(LEGACY_KEY);
  const saved = savedLiveGame(storage, { hard });
  if (saved && saved.date === today && (!answer || saved.answer === answer)) return saved;
  const game = newGame(today, answer);
  return hard ? { ...game, hard: true } : game;
}

const STATUSES = ['playing', 'won', 'lost'];

/** Whether a stored value can be used as a saved game. */
export function isSavedGame(g) {
  return Boolean(g) && isValidDateKey(g.date) && STATUSES.includes(g.status)
    && Array.isArray(g.guesses) && g.guesses.every((k) => typeof k === 'string');
}

/** The saved daily game as stored, or null (no clean-up, no new game). */
export function savedLiveGame(storage, { hard = false } = {}) {
  const g = read(storage, gameKey(hard));
  return isSavedGame(g) ? g : null;
}

/** `game`, or `saved` if that is the same puzzle further along (another tab played it). */
export function newerGame(game, saved) {
  if (!saved || saved.date !== game.date || saved.answer !== game.answer || game.status !== 'playing') return game;
  return saved.status !== 'playing' || saved.guesses.length > game.guesses.length ? saved : game;
}

/** Saves the game, unless the saved copy of the same puzzle is further along. */
export function saveGame(storage, game, { hard = false } = {}) {
  if (newerGame(game, savedLiveGame(storage, { hard })) !== game) return;
  storage.setItem(gameKey(hard), JSON.stringify(game));
}

/** Saved stats, with anything missing or malformed replaced by its empty value. */
export function loadStats(storage, { hard = false } = {}) {
  const raw = read(storage, statsKey(hard));
  if (!raw || typeof raw !== 'object') return emptyStats();
  const count = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  const date = (v) => (isValidDateKey(v) ? v : null);
  const dist = raw.distribution && typeof raw.distribution === 'object' ? raw.distribution : {};
  return {
    played: count(raw.played),
    wins: count(raw.wins),
    currentStreak: count(raw.currentStreak),
    maxStreak: count(raw.maxStreak),
    lastCompleted: date(raw.lastCompleted),
    lastWon: date(raw.lastWon),
    distribution: Object.fromEntries(Object.entries(dist).filter(([k, v]) => /^\d+$/.test(k) && count(v) > 0)),
  };
}

export function saveStats(storage, stats, { hard = false } = {}) {
  storage.setItem(statsKey(hard), JSON.stringify(stats));
}
