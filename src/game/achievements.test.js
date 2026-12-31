import {
  achievementInfo, achievementRows, earnedIds, emptyProgress, loadProgress, migrateProgress, recordGame,
  saveProgress, unlockNew, ACHIEVEMENTS_KEY,
} from './achievements';
import { CONTINENTS, CONTINENT_COUNTRIES, CONTINENT_OF } from './continents';
import { COUNTRIES } from './countries';
import {
  HARD_GUESS_LIMIT, GUESS_LIMIT, answerFor, answerForDate, dateKey, hardAnswerForDate, limitFor, loadGame, loadStats,
  saveGame, saveStats, shareText,
} from './logic';
import { archiveStatuses, loadArchiveGame, saveArchiveGame } from './archive';
import { ANSWER_POOL } from './answerPool';

const game = (date, answer, guesses, status, extra = {}) => ({ date, answer, guesses, status, ...extra });

describe('continents', () => {
  test('every country is on exactly one continent', () => {
    const all = Object.values(CONTINENT_COUNTRIES).flat();
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBe(COUNTRIES.length);
    for (const c of COUNTRIES) expect(CONTINENT_OF.get(c.key)).toBeTruthy();
  });
});

describe('recordGame', () => {
  test('counts wins, guesses, first-guess and hard wins once per game', () => {
    let p = emptyProgress();
    p = recordGame(p, game('2026-01-01', 'peru', ['peru'], 'won', { hard: true }));
    p = recordGame(p, game('2026-01-02', 'chad', ['peru', 'mali'], 'lost'));
    expect(p).toMatchObject({ wins: 1, guesses: 3, oneGuess: 1, hardWins: 1, solved: ['peru'] });
    expect(recordGame(p, game('2026-01-01', 'peru', ['peru'], 'won', { hard: true }))).toBe(p);
  });
  test('ignores unfinished games; live and archive of the same date both count', () => {
    const p = emptyProgress();
    expect(recordGame(p, game('2026-01-01', 'peru', ['chad'], 'playing'))).toBe(p);
    const a = recordGame(p, game('2026-01-01', 'peru', ['peru'], 'won'));
    const b = recordGame(a, game('2026-01-01', 'peru', ['peru'], 'won'), { archive: true });
    expect(b.wins).toBe(2);
    expect(b.solved).toEqual(['peru']);
  });
});

describe('earned and unlocked', () => {
  test('ladder tiers unlock as counts pass them', () => {
    const ids = earnedIds({ ...emptyProgress(), wins: 10, guesses: 99 }, 30);
    expect(ids).toEqual(expect.arrayContaining(['wins:1', 'wins:10', 'guesses:10', 'streak:7', 'streak:30']));
    expect(ids).not.toContain('wins:100');
    expect(ids).not.toContain('guesses:100');
  });
  test('every continent, and a whole continent', () => {
    const one = CONTINENTS.map((c) => CONTINENT_COUNTRIES[c][0]);
    expect(earnedIds({ ...emptyProgress(), solved: one.slice(1) }, 0)).not.toContain('continents:all');
    expect(earnedIds({ ...emptyProgress(), solved: one }, 0)).toContain('continents:all');
    const sa = earnedIds({ ...emptyProgress(), solved: CONTINENT_COUNTRIES['South America'] }, 0);
    expect(sa).toContain('continent:South America');
  });
  test('unlockNew returns only new ids and stamps them', () => {
    const p = { ...emptyProgress(), wins: 1, unlocked: {} };
    const r = unlockNew(p, 0, '2026-12-30');
    expect(r.fresh).toEqual(['wins:1']);
    expect(r.progress.unlocked['wins:1']).toBe('2026-12-30');
    expect(unlockNew(r.progress, 0, '2026-12-31').fresh).toEqual([]);
  });
  test('info for every kind of id', () => {
    expect(achievementInfo('wins:1000').title).toBe('1,000 wins');
    expect(achievementInfo('streak:7').title).toBe('7-day streak');
    expect(achievementInfo('continent:Africa').title).toBe('All of Africa');
    expect(achievementInfo('continents:all').title).toBe('Every continent');
    expect(achievementInfo('nope:1')).toBeNull();
  });
});

describe('achievementRows', () => {
  test('a new player sees one row per ladder and no continent rows', () => {
    const rows = achievementRows(emptyProgress(), 0, { showHard: false });
    expect(rows.map((r) => r.id)).toEqual(['wins', 'streak', 'guesses', 'oneGuess', 'continents:all']);
    expect(rows[0]).toMatchObject({ title: 'First win', current: 0, target: 1, earned: [] });
  });
  test('next tier shows after one is earned; finished ladders are complete', () => {
    const rows = achievementRows({ ...emptyProgress(), wins: 37, guesses: 5000 }, 0, { showHard: false });
    expect(rows[0]).toMatchObject({ title: '100 wins', current: 37, target: 100, earned: ['First win', '10 wins'] });
    expect(rows[2]).toMatchObject({ complete: true, current: 1000 });
  });
  test('continent rows appear after every continent', () => {
    const one = CONTINENTS.map((c) => CONTINENT_COUNTRIES[c][0]);
    const rows = achievementRows({ ...emptyProgress(), solved: one }, 0);
    expect(rows.filter((r) => r.id.startsWith('continent:'))).toHaveLength(6);
    expect(rows.find((r) => r.id === 'continent:Africa')).toMatchObject({ current: 1, target: 54 });
  });
});

describe('migrateProgress', () => {
  test('starts from stats, counts archive games, skips today already in stats, unlocks quietly', () => {
    const stats = { played: 12, wins: 10, maxStreak: 7, lastCompleted: '2026-12-30', distribution: { 3: 10 } };
    const p = migrateProgress({
      stats,
      archiveGames: [game('2025-01-01', 'peru', ['peru'], 'won'), game('2025-01-02', 'chad', [], 'playing')],
      liveGame: game('2026-12-30', 'mali', ['chad', 'mali'], 'won'),
      today: '2026-12-30',
    });
    expect(p).toMatchObject({ wins: 11, guesses: 30 + 20 + 1, oneGuess: 1 });
    expect(p.solved).toEqual(['mali', 'peru']);
    expect(p.unlocked['streak:7']).toBe('2026-12-30');
    expect(p.unlocked['wins:10']).toBe('2026-12-30');
    expect(recordGame(p, game('2026-12-30', 'mali', ['chad', 'mali'], 'won'))).toBe(p);
  });
});

describe('persistence', () => {
  test('round-trips and rejects junk', () => {
    const data = {};
    const s = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
    expect(loadProgress(s)).toBeNull();
    const p = { ...emptyProgress(), wins: 3, solved: ['peru'] };
    saveProgress(s, p);
    expect(loadProgress(s)).toEqual(p);
    data[ACHIEVEMENTS_KEY] = '{"wins":-4,"solved":"x"}';
    expect(loadProgress(s)).toMatchObject({ wins: 0, solved: [] });
  });
});

describe('hard mode', () => {
  test('limit by mode', () => {
    expect(limitFor(true)).toBe(HARD_GUESS_LIMIT);
    expect(limitFor(false)).toBe(GUESS_LIMIT);
  });
  test('hard answer is never the normal answer, and walks the pool without repeats in a cycle', () => {
    const days = [];
    for (let t = Date.UTC(2024, 0, 1), i = 0; i < ANSWER_POOL.length; i += 1, t += 86400000) days.push(dateKey(new Date(t)));
    const hard = days.map((d) => hardAnswerForDate(d, ANSWER_POOL));
    days.forEach((d, i) => expect(hard[i]).not.toBe(answerForDate(d, ANSWER_POOL)));
    expect(new Set(hard).size).toBeGreaterThan(ANSWER_POOL.length - 5);
    expect(answerFor(days[3], ANSWER_POOL, true)).toBe(hard[3]);
  });
  test('hard games, stats and archive are stored apart from normal ones', () => {
    const data = {};
    const s = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; }, removeItem: (k) => { delete data[k]; } };
    const g = loadGame(s, '2026-12-30', 'peru', { hard: true });
    expect(g.hard).toBe(true);
    saveGame(s, { ...g, guesses: ['chad'] }, { hard: true });
    expect(loadGame(s, '2026-12-30', 'peru').guesses).toEqual([]);
    expect(loadGame(s, '2026-12-30', 'peru', { hard: true }).guesses).toEqual(['chad']);
    saveStats(s, { ...loadStats(s), wins: 4 }, { hard: true });
    expect(loadStats(s).wins).toBe(0);
    expect(loadStats(s, { hard: true }).wins).toBe(4);
    saveArchiveGame(s, { date: '2025-01-01', answer: 'mali', guesses: ['mali'], status: 'won', hard: true }, { hard: true });
    expect(archiveStatuses(s)).toEqual({});
    expect(archiveStatuses(s, { hard: true })).toEqual({ '2025-01-01': 'won' });
    expect(loadArchiveGame(s, '2025-01-02', 'mali', { hard: true }).hard).toBe(true);
  });
  test('a hard game and a normal game on the same date both count toward achievements', () => {
    let p = recordGame(emptyProgress(), game('2026-01-01', 'peru', ['peru'], 'won'));
    p = recordGame(p, game('2026-01-01', 'chad', ['chad'], 'won', { hard: true }));
    expect(p).toMatchObject({ wins: 2, hardWins: 1 });
  });
  test('hard ladder hidden until hard mode is on or won in', () => {
    expect(achievementRows(emptyProgress(), 0, { showHard: false }).map((r) => r.id)).not.toContain('hardWins');
    expect(achievementRows(emptyProgress(), 0, { showHard: true }).map((r) => r.id)).toContain('hardWins');
    expect(achievementRows({ ...emptyProgress(), hardWins: 1 }, 0, { showHard: false }).map((r) => r.id)).toContain('hardWins');
  });
  test('share text marks hard mode', () => {
    const rows = [{ score: 10, correct: false }, { score: 100, correct: true }];
    expect(shareText({ date: '2024-01-02', status: 'won', rows, limit: 6, hard: true })).toMatch(/^Biomedle #2 \(hard mode\) 2\/6\n/);
    expect(shareText({ date: '2024-01-02', status: 'won', rows, limit: 6, hard: true, archive: true })).toMatch(/\(archive, hard mode\)/);
  });
});
