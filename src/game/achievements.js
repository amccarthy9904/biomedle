// Achievements: pure logic plus localStorage persistence, no React.
//
// Most achievements are ladders (win 1 -> 10 -> 100 -> 1000 games). The Statistics window shows one row per
// ladder: the next goal with a progress bar and the tiers already earned, so a new player sees a short list and
// later tiers appear as earlier ones are reached. Continent completion rows appear only after the
// "every continent" achievement, for the same reason.
//
// Counts include archive games as well as daily ones; streaks come from the daily stats only.
import { CONTINENTS, CONTINENT_COUNTRIES, CONTINENT_OF } from './continents';

export const ACHIEVEMENTS_KEY = 'biomedle:v2:achievements';

const fmt = (n) => n.toLocaleString('en-US');
const plural = (n, one, many) => (n === 1 ? one : many);

export const LADDERS = [
  {
    id: 'wins',
    icon: '🏆',
    tiers: [1, 10, 100, 1000],
    title: (n) => (n === 1 ? 'First win' : `${fmt(n)} wins`),
    desc: (n) => (n === 1 ? 'Win a game' : `Win ${fmt(n)} games`),
  },
  {
    id: 'streak',
    icon: '🔥',
    tiers: [7, 30, 100],
    title: (n) => `${n}-day streak`,
    desc: (n) => `Win the daily puzzle ${n} days in a row`,
  },
  {
    id: 'guesses',
    icon: '🔎',
    tiers: [10, 100, 1000],
    title: (n) => `${fmt(n)} countries guessed`,
    desc: (n) => `Make ${fmt(n)} guesses in total`,
  },
  {
    id: 'oneGuess',
    icon: '🎯',
    tiers: [1, 10, 50],
    title: (n) => (n === 1 ? 'First-guess win' : `${n} first-guess wins`),
    desc: (n) => `Get the country on your first guess${n === 1 ? '' : ` ${n} times`}`,
  },
  {
    id: 'hardWins',
    icon: '⛰️',
    tiers: [1, 10, 100],
    title: (n) => (n === 1 ? 'Hard mode win' : `${fmt(n)} hard mode wins`),
    desc: (n) => `Win ${n === 1 ? 'a game' : `${fmt(n)} games`} in hard mode`,
  },
];

const ALL_CONTINENTS = 'continents:all';
const continentId = (c) => `continent:${c}`;

export function emptyProgress() {
  return { wins: 0, guesses: 0, oneGuess: 0, hardWins: 0, solved: [], seen: {}, unlocked: {} };
}

/** Countries solved per continent, and how many continents have at least one. */
function continentCounts(solved) {
  const counts = Object.fromEntries(CONTINENTS.map((c) => [c, 0]));
  for (const key of new Set(solved)) {
    const c = CONTINENT_OF.get(key);
    if (c) counts[c] += 1;
  }
  return counts;
}

function metric(progress, maxStreak, id) {
  return id === 'streak' ? maxStreak : progress[id] || 0;
}

/** Every achievement id the player has earned now. */
export function earnedIds(progress, maxStreak) {
  const out = [];
  for (const l of LADDERS) {
    const v = metric(progress, maxStreak, l.id);
    for (const t of l.tiers) if (v >= t) out.push(`${l.id}:${t}`);
  }
  const counts = continentCounts(progress.solved);
  if (CONTINENTS.every((c) => counts[c] > 0)) out.push(ALL_CONTINENTS);
  for (const c of CONTINENTS) if (counts[c] >= CONTINENT_COUNTRIES[c].length) out.push(continentId(c));
  return out;
}

/** { icon, title, desc } for an achievement id, for the unlock popup. */
export function achievementInfo(id) {
  if (id === ALL_CONTINENTS) return { id, icon: '🧭', title: 'Every continent', desc: 'Solve a country on every continent' };
  if (id.startsWith('continent:')) {
    const c = id.slice('continent:'.length);
    return { id, icon: '🗺️', title: `All of ${c}`, desc: `Solve every country in ${c}` };
  }
  const [lid, n] = id.split(':');
  const l = LADDERS.find((x) => x.id === lid);
  if (!l) return null;
  const t = Number(n);
  return { id, icon: l.icon, title: l.title(t), desc: l.desc(t) };
}

/**
 * Add a finished game to the counts. Each game counts once, keyed by mode and date, so reloading the page
 * or replaying an archive puzzle after finishing it doesn't count twice. Returns the same object when nothing
 * changed.
 */
export function recordGame(progress, game, { archive = false } = {}) {
  if (!game || game.status === 'playing') return progress;
  const key = `${archive ? 'archive' : 'live'}${game.hard ? '-hard' : ''}:${game.date}`;
  if (progress.seen[key]) return progress;
  const won = game.status === 'won';
  const solved = won && game.answer && !progress.solved.includes(game.answer)
    ? [...progress.solved, game.answer]
    : progress.solved;
  return {
    ...progress,
    wins: progress.wins + (won ? 1 : 0),
    guesses: progress.guesses + game.guesses.length,
    oneGuess: progress.oneGuess + (won && game.guesses.length === 1 ? 1 : 0),
    hardWins: progress.hardWins + (won && game.hard ? 1 : 0),
    solved,
    seen: { ...progress.seen, [key]: 1 },
  };
}

/** Mark newly earned achievements as unlocked. Returns { progress, fresh } with fresh in earning order. */
export function unlockNew(progress, maxStreak, today) {
  const fresh = earnedIds(progress, maxStreak).filter((id) => !progress.unlocked[id]);
  if (!fresh.length) return { progress, fresh };
  const unlocked = { ...progress.unlocked };
  for (const id of fresh) unlocked[id] = today;
  return { progress: { ...progress, unlocked }, fresh };
}

/**
 * Rows for the Statistics window. Each ladder: the next goal with progress, plus the tiers earned.
 * Continents: one "every continent" row; once earned, a row per continent.
 * Row: { id, icon, title, desc, current, target, complete, earned: [titles] }.
 * maxStreak is the best daily streak in either mode.
 */
export function achievementRows(progress, maxStreak, { showHard = true } = {}) {
  // The hard mode ladder stays out of the list until the player turns hard mode on or wins in it.
  const ladders = LADDERS.filter((l) => l.id !== 'hardWins' || showHard || progress.hardWins > 0);
  const rows = ladders.map((l) => {
    const v = metric(progress, maxStreak, l.id);
    const earned = l.tiers.filter((t) => v >= t);
    const next = l.tiers.find((t) => v < t);
    const goal = next ?? l.tiers[l.tiers.length - 1];
    return {
      id: l.id,
      icon: l.icon,
      title: l.title(goal),
      desc: l.desc(goal),
      current: Math.min(v, goal),
      target: goal,
      complete: next === undefined,
      earned: earned.map((t) => l.title(t)),
    };
  });
  const counts = continentCounts(progress.solved);
  const reached = CONTINENTS.filter((c) => counts[c] > 0).length;
  rows.push({
    id: ALL_CONTINENTS,
    icon: '🧭',
    title: 'Every continent',
    desc: 'Solve a country on every continent',
    current: reached,
    target: CONTINENTS.length,
    complete: reached === CONTINENTS.length,
    earned: reached === CONTINENTS.length ? ['Every continent'] : [],
  });
  if (reached === CONTINENTS.length) {
    for (const c of CONTINENTS) {
      const total = CONTINENT_COUNTRIES[c].length;
      rows.push({
        id: continentId(c),
        icon: '🗺️',
        title: `All of ${c}`,
        desc: `Solve every country in ${c}`,
        current: counts[c],
        target: total,
        complete: counts[c] >= total,
        earned: counts[c] >= total ? [`All of ${c}`] : [],
      });
    }
  }
  return rows;
}

/** How many achievements are earned, for the section heading. */
export function earnedCount(progress, maxStreak) {
  return earnedIds(progress, maxStreak).length;
}

// ---- persistence ----

function sane(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const base = emptyProgress();
  const num = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  return {
    wins: num(raw.wins),
    guesses: num(raw.guesses),
    oneGuess: num(raw.oneGuess),
    hardWins: num(raw.hardWins),
    solved: Array.isArray(raw.solved) ? raw.solved.filter((k) => typeof k === 'string') : base.solved,
    seen: raw.seen && typeof raw.seen === 'object' ? raw.seen : base.seen,
    unlocked: raw.unlocked && typeof raw.unlocked === 'object' ? raw.unlocked : base.unlocked,
  };
}

/**
 * First run for an existing player: start the counts from what is already stored, so they don't start from
 * zero. Wins come from the daily stats; guesses are estimated from the guess distribution (a loss used every
 * guess); finished archive games and today's finished game are added game by game. Everything earned this way
 * is unlocked quietly, without popups.
 */
export function migrateProgress({ stats, archiveGames = [], liveGame = null, guessLimit = 10, today }) {
  let p = emptyProgress();
  if (stats && stats.played) {
    const dist = stats.distribution || {};
    const winGuesses = Object.entries(dist).reduce((sum, [k, v]) => sum + Number(k) * v, 0);
    p.wins = stats.wins;
    p.guesses = winGuesses + (stats.played - stats.wins) * guessLimit;
  }
  if (liveGame && liveGame.status !== 'playing' && stats && stats.lastCompleted === liveGame.date) {
    // Already in the stats above: mark it seen and note the country, without counting it again.
    p.seen = { [`live:${liveGame.date}`]: 1 };
    if (liveGame.status === 'won' && liveGame.answer) p.solved = [liveGame.answer];
  }
  for (const g of archiveGames) p = recordGame(p, g, { archive: true });
  return unlockNew(p, stats?.maxStreak || 0, today).progress;
}

export function loadProgress(storage) {
  try {
    const raw = storage.getItem(ACHIEVEMENTS_KEY);
    return raw ? sane(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveProgress(storage, progress) {
  try {
    storage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(progress));
  } catch {
    // Storage full or blocked: progress still counts for this visit.
  }
}
