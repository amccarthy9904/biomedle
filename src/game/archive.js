// Archive mode and countdown helpers: pure, no React. Rollover is UTC midnight, same as logic.js.
import { EPOCH, dateKey, newGame } from './logic';

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ARCHIVE_KEY = 'biomedle:v2:archive';
const HARD_ARCHIVE_KEY = 'biomedle:v2:hard:archive';
const archiveKey = (hard) => (hard ? HARD_ARCHIVE_KEY : ARCHIVE_KEY);

/** True for a real calendar date written as YYYY-MM-DD (rejects 2024-02-30 etc.). */
export function isValidDateKey(key) {
  if (typeof key !== 'string' || !DATE_RE.test(key)) return false;
  const t = Date.parse(`${key}T00:00:00Z`);
  return !Number.isNaN(t) && dateKey(new Date(t)) === key;
}

/** Latest archive date: yesterday (UTC). Today's puzzle is the live game; future ones would leak answers. */
export function lastArchiveDate(today) {
  return dateKey(new Date(Date.parse(`${today}T00:00:00Z`) - DAY_MS));
}

export function isArchiveDate(key, today) {
  return isValidDateKey(key) && key >= EPOCH && key <= lastArchiveDate(today);
}

/** All archive dates, newest first (empty if today is the first puzzle). */
export function archiveDates(today) {
  const out = [];
  const last = Date.parse(`${lastArchiveDate(today)}T00:00:00Z`);
  for (let t = last; t >= Date.parse(`${EPOCH}T00:00:00Z`); t -= DAY_MS) out.push(dateKey(new Date(t)));
  return out;
}

/**
 * Decide which puzzle a ?date= param asks for.
 * Returns { date, archive, message }: archive=false means play today's live puzzle;
 * message is set when the param was present but unusable.
 */
export function resolvePuzzleParam(param, today) {
  if (param === null || param === undefined || param === '') return { date: today, archive: false, message: null };
  if (param === today) return { date: today, archive: false, message: null };
  if (!isValidDateKey(param)) return { date: today, archive: false, message: 'That date isn’t valid, so here is today’s puzzle.' };
  if (param > today) return { date: today, archive: false, message: 'That puzzle isn’t available yet, so here is today’s puzzle.' };
  if (param < EPOCH) return { date: today, archive: false, message: 'There is no puzzle that early, so here is today’s puzzle.' };
  return { date: param, archive: true, message: null };
}

/** A random archive date, or null if none exist. `rand` returns [0,1). `exclude` avoids a repeat. */
export function randomArchiveDate(today, rand = Math.random, exclude = null) {
  const dates = archiveDates(today).filter((d) => d !== exclude);
  if (!dates.length) return null;
  return dates[Math.min(dates.length - 1, Math.floor(rand() * dates.length))];
}

// ---- countdown ----

/** 'HH:MM:SS' for a millisecond count (never negative). */
export function formatCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

// ---- archive persistence: separate from the daily game and from stats ----

function readAll(storage, hard = false) {
  try {
    const raw = storage.getItem(archiveKey(hard));
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

/** Saved archive game for a date, or a new one if missing or played against a different answer. */
export function loadArchiveGame(storage, date, answer, { hard = false } = {}) {
  const saved = readAll(storage, hard)[date];
  if (saved && saved.date === date && Array.isArray(saved.guesses) && saved.status && saved.answer === answer) return saved;
  const game = newGame(date, answer);
  return hard ? { ...game, hard: true } : game;
}

export function saveArchiveGame(storage, game, { hard = false } = {}) {
  storage.setItem(archiveKey(hard), JSON.stringify({ ...readAll(storage, hard), [game.date]: game }));
}

/** Every saved archive game, finished or not. */
export function archiveGames(storage, { hard = false } = {}) {
  return Object.values(readAll(storage, hard)).filter((g) => g && Array.isArray(g.guesses) && g.status);
}

/** { 'YYYY-MM-DD': 'won' | 'lost' | 'playing' } for the archive list. */
export function archiveStatuses(storage, { hard = false } = {}) {
  const out = {};
  for (const [d, g] of Object.entries(readAll(storage, hard))) if (g && g.status && (g.status !== 'playing' || g.guesses?.length)) out[d] = g.status;
  return out;
}
