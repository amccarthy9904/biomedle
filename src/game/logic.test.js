import {
  GUESS_LIMIT, JOINS, NO_REPEAT_DAYS, SMALL_ISLANDS, hardAnswerForDate, dateKey, puzzleNumber, answerForDate, normalize, resolveGuess, suggest,
  similarity, areaHint, sizeDiff, sizeDiffText, newGame, applyGuess, emptyStats, recordResult, displayStreak,
  shareText, scoreSquare, loadGame, saveGame, loadStats, saveStats, msUntilNextPuzzle, todayKey,
} from './logic';
import seedrandom from 'seedrandom';
import { COUNTRIES } from './countries';
import { ANSWER_POOL } from './answerPool';

const fakeStorage = (init = {}) => {
  const data = { ...init };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
};

describe('dateKey', () => {
  test('formats UTC date with zero padding', () => {
    expect(dateKey(new Date(Date.UTC(2024, 0, 5, 12)))).toBe('2024-01-05');
    expect(dateKey(new Date(Date.UTC(2024, 11, 31)))).toBe('2024-12-31');
  });
  test('just before / after UTC midnight', () => {
    expect(dateKey(new Date(Date.UTC(2024, 2, 9, 23, 59, 59, 999)))).toBe('2024-03-09');
    expect(dateKey(new Date(Date.UTC(2024, 2, 10, 0, 0, 0, 0)))).toBe('2024-03-10');
  });
});

describe('puzzleNumber', () => {
  test('epoch and consecutive days', () => {
    expect(puzzleNumber('2024-01-01')).toBe(1);
    expect(puzzleNumber('2024-01-02')).toBe(2);
  });
  test('across leap day', () => {
    expect(puzzleNumber('2024-02-28')).toBe(59);
    expect(puzzleNumber('2024-02-29')).toBe(60);
    expect(puzzleNumber('2024-03-01')).toBe(61);
  });
  test('across DST change dates', () => {
    expect(puzzleNumber('2024-03-10') - puzzleNumber('2024-03-09')).toBe(1);
    expect(puzzleNumber('2024-03-11') - puzzleNumber('2024-03-10')).toBe(1);
    expect(puzzleNumber('2024-11-03') - puzzleNumber('2024-11-02')).toBe(1);
    expect(puzzleNumber('2024-11-04') - puzzleNumber('2024-11-03')).toBe(1);
    expect(puzzleNumber('2025-01-01')).toBe(367);
  });
});

describe('the puzzle day changes at midnight Eastern', () => {
  const H = 3600000;
  test.each([
    ['winter, a second before', '2027-01-05T04:59:59Z', '2027-01-04', 1000],
    ['winter, at midnight', '2027-01-05T05:00:00Z', '2027-01-05', 24 * H],
    ['winter, after UTC midnight', '2027-01-05T00:30:00Z', '2027-01-04', 4.5 * H],
    ['summer, a second before', '2027-07-05T03:59:59Z', '2027-07-04', 1000],
    ['summer, at midnight', '2027-07-05T04:00:00Z', '2027-07-05', 24 * H],
    ['clocks go forward: 23-hour day', '2027-03-14T05:00:00Z', '2027-03-14', 23 * H],
    ['clocks go back: 25-hour day', '2027-11-07T04:00:00Z', '2027-11-07', 25 * H],
    ['new year', '2027-01-01T04:00:00Z', '2026-12-31', H],
  ])('%s', (_, now, day, left) => {
    expect(todayKey(new Date(now))).toBe(day);
    expect(msUntilNextPuzzle(new Date(now))).toBe(left);
  });
  test('every hour for two years: the countdown lands exactly on the next day', () => {
    for (let t = Date.parse('2027-01-01T00:30:00Z'); t < Date.parse('2029-01-01T00:00:00Z'); t += H) {
      const next = t + msUntilNextPuzzle(new Date(t));
      const day = todayKey(new Date(t));
      expect(todayKey(new Date(next - 1))).toBe(day);
      expect(puzzleNumber(todayKey(new Date(next)))).toBe(puzzleNumber(day) + 1);
    }
  });
});

describe('answerForDate', () => {
  const pool = Array.from({ length: 20 }, (_, i) => `country-${i}`);
  const dayKey = (n) => dateKey(new Date(Date.UTC(2024, 0, 1 + n)));

  test('deterministic', () => {
    expect(answerForDate('2024-05-05', pool)).toBe(answerForDate('2024-05-05', pool));
  });
  test('a full cycle covers the pool with no repeats', () => {
    const answers = pool.map((_, i) => answerForDate(dayKey(i), pool));
    expect(new Set(answers).size).toBe(pool.length);
    expect([...answers].sort()).toEqual([...pool].sort());
  });
  test('old seed collision dates can differ', () => {
    const a = answerForDate('2024-12-01', pool);
    const b = answerForDate('2024-01-11', pool);
    // they are in different positions of the cycle structure; at least verify both valid
    expect(pool).toContain(a);
    expect(pool).toContain(b);
    const many = new Set();
    for (let i = 0; i < 40; i += 1) many.add(answerForDate(dayKey(i), pool));
    expect(many.size).toBeGreaterThan(1);
    expect(a === b && puzzleNumber('2024-12-01') % 20 !== puzzleNumber('2024-01-11') % 20).toBe(false);
  });
  test('pool order does not matter', () => {
    const rev = [...pool].reverse();
    for (let i = 0; i < 25; i += 1) {
      expect(answerForDate(dayKey(i), rev)).toBe(answerForDate(dayKey(i), pool));
    }
  });
  test('does not mutate the pool', () => {
    const copy = [...pool].reverse();
    const snapshot = [...copy];
    answerForDate('2024-02-02', copy);
    expect(copy).toEqual(snapshot);
  });
  test('empty pool throws', () => {
    expect(() => answerForDate('2024-01-01', [])).toThrow();
  });
});

describe('a country that joins later (Kosovo)', () => {
  const day = (n) => dateKey(new Date(Date.UTC(2024, 0, 1 + n)));
  const start = puzzleNumber(JOINS.kosovo) - 1;
  const old = ANSWER_POOL.filter((k) => k !== 'kosovo').sort();
  // The schedule as it was with 196 countries, written out so a change in logic.js can't change it too.
  const before = (n, name) => {
    const rng = seedrandom(`${name}-${Math.floor(n / 196)}`);
    const out = [...old];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return [out[n % 196], out[((n % 196) + 1) % 196]];
  };

  test('joins at the start of a cycle of the 196 older countries', () => {
    expect(old).toHaveLength(196);
    expect(start % 196).toBe(0);
  });
  test('every answer before that day is unchanged, in both modes', () => {
    for (let n = 0; n < start; n += 1) {
      const [normal] = before(n, 'biomedle-cycle');
      const [hard, next] = before(n, 'biomedle-hard-cycle');
      expect([day(n), answerForDate(day(n), ANSWER_POOL)]).toEqual([day(n), normal]);
      expect([day(n), hardAnswerForDate(day(n), ANSWER_POOL)]).toEqual([day(n), hard === normal ? next : hard]);
    }
  });
});

describe('weighted schedule from 2027-03-22', () => {
  const day = (n) => dateKey(new Date(Date.UTC(2024, 0, 1 + n)));
  const start = puzzleNumber('2027-03-22') - 1;
  const GROUP = 178 * 4 + 19; // four cycles: the 178 other countries four times, each small island once
  const modes = [['normal', answerForDate], ['hard', hardAnswerForDate]];

  test('the small islands are 19 countries of the pool', () => {
    expect(new Set(SMALL_ISLANDS).size).toBe(19);
    expect(SMALL_ISLANDS.filter((k) => !ANSWER_POOL.includes(k))).toEqual([]);
  });
  test.each(modes)('%s: small islands come up exactly a quarter as often as every other country', (_, answer) => {
    for (const group of [0, 1, 2]) {
      const count = Object.fromEntries(ANSWER_POOL.map((k) => [k, 0]));
      for (let i = 0; i < GROUP; i += 1) count[answer(day(start + group * GROUP + i), ANSWER_POOL)] += 1;
      expect(count).toEqual(Object.fromEntries(ANSWER_POOL.map((k) => [k, SMALL_ISLANDS.includes(k) ? 1 : 4])));
    }
  });
  test.each(modes)('%s: no country again within 30 days, up to 2045', (_, answer) => {
    expect(NO_REPEAT_DAYS).toBe(30);
    const last = new Map();
    const repeats = [];
    for (let n = start - 30; n < puzzleNumber('2046-01-01') - 1; n += 1) {
      const k = answer(day(n), ANSWER_POOL);
      if (n >= start && n - last.get(k) <= 30) repeats.push([day(n), k]);
      last.set(k, n);
    }
    expect(repeats).toEqual([]);
  });
  test('the two modes never have the same country on the same day', () => {
    for (let n = start; n < puzzleNumber('2046-01-01') - 1; n += 1) {
      expect(answerForDate(day(n), ANSWER_POOL)).not.toBe(hardAnswerForDate(day(n), ANSWER_POOL));
    }
  });
  test('the same answers whatever the pool order and whichever day is asked first', () => {
    const late = day(start + 2000);
    const fresh = [...ANSWER_POOL].reverse();
    expect(hardAnswerForDate(late, fresh)).toBe(hardAnswerForDate(late, ANSWER_POOL));
    for (let n = start + 400; n >= start; n -= 7) {
      expect(answerForDate(day(n), fresh)).toBe(answerForDate(day(n), ANSWER_POOL));
    }
  });
  // Fails if an edit moves the published schedule: people's saved games and the archive depend on it.
  test('fixed answers', () => {
    const list = (answer) => [0, 1, 2, 183, 731, 2000].map((i) => answer(day(start + i), ANSWER_POOL));
    expect(list(answerForDate)).toMatchInlineSnapshot(`
      [
        "andorra",
        "guatemala",
        "taiwan, province of china",
        "sudan",
        "new zealand",
        "estonia",
      ]
    `);
    expect(list(hardAnswerForDate)).toMatchInlineSnapshot(`
      [
        "slovenia",
        "czechia",
        "colombia",
        "belarus",
        "niger",
        "thailand",
      ]
    `);
  });
});

describe('normalize', () => {
  test('accents, case, punctuation', () => {
    expect(normalize('Türkiye')).toBe('turkiye');
    expect(normalize("Côte d'Ivoire")).toBe('cote divoire');
    expect(normalize('  U.S.A.  ')).toBe('u s a');
    expect(normalize('')).toBe('');
  });
});

describe('resolveGuess', () => {
  test('names, accents, case', () => {
    expect(resolveGuess('Türkiye', COUNTRIES)).toBe('türkiye');
    expect(resolveGuess('turkiye', COUNTRIES)).toBe('türkiye');
    expect(resolveGuess("cote d'ivoire", COUNTRIES)).toBe("côte d'ivoire");
    expect(resolveGuess('ANDORRA', COUNTRIES)).toBe('andorra');
  });
  // Regression: apostrophes are stripped, not turned into spaces.
  test('apostrophe-less "cote divoire" resolves', () => {
    expect(resolveGuess('cote divoire', COUNTRIES)).toBe("côte d'ivoire");
    expect(resolveGuess('cote d ivoire', COUNTRIES)).toBe("côte d'ivoire");
  });
  test('aliases', () => {
    expect(resolveGuess('UK', COUNTRIES)).toBe('united kingdom of great britain and northern ireland');
    expect(resolveGuess('usa', COUNTRIES)).toBe('united states of america');
    expect(resolveGuess('Ivory Coast', COUNTRIES)).toBe("côte d'ivoire");
    expect(resolveGuess('Turkey', COUNTRIES)).toBe('türkiye');
  });
  test('unknown or empty gives null', () => {
    expect(resolveGuess('Narnia', COUNTRIES)).toBeNull();
    expect(resolveGuess('', COUNTRIES)).toBeNull();
    expect(resolveGuess('   !! ', COUNTRIES)).toBeNull();
  });
});

describe('common country names', () => {
  const name = (text) => COUNTRIES.find((c) => c.key === resolveGuess(text, COUNTRIES))?.name;
  test.each([
    ['UAE', 'United Arab Emirates'], ['PNG', 'Papua New Guinea'], ['nz', 'New Zealand'], ['CAR', 'Central African Republic'],
    ['St Lucia', 'Saint Lucia'], ['St. Kitts', 'Saint Kitts and Nevis'], ['st kitts and nevis', 'Saint Kitts and Nevis'],
    ['St Vincent', 'Saint Vincent and the Grenadines'], ['the Gambia', 'Gambia'], ['The Bahamas', 'Bahamas'],
    ['the netherlands', 'Netherlands'], ['The Philippines', 'Philippines'],
    ['democratic republic of congo', 'Democratic Republic of the Congo'], ['the republic of congo', 'Republic of the Congo'],
    ['Congo', 'Republic of the Congo'],
  ])('%s is %s, and the first suggestion', (text, expected) => {
    expect(name(text)).toBe(expected);
    expect(suggest(text, COUNTRIES)[0].name).toBe(expected);
  });
  test('every name and alias belongs to one country', () => {
    for (const c of COUNTRIES) for (const n of [c.key, c.name, ...c.aliases]) expect([n, resolveGuess(n, COUNTRIES)]).toEqual([n, c.key]);
  });
  test('partly typed names still suggest', () => {
    expect(suggest('st l', COUNTRIES)[0].name).toBe('Saint Lucia');
    expect(suggest('the g', COUNTRIES).map((c) => c.name)).toContain('Gambia');
    expect(suggest('the', COUNTRIES).length).toBeGreaterThan(0);
  });
});

describe('suggest', () => {
  const list = [
    { key: 'a', name: 'Guinea', aliases: [] },
    { key: 'b', name: 'Papua New Guinea', aliases: [] },
    { key: 'c', name: 'Equatorial Guinea', aliases: [] },
    { key: 'd', name: 'Guinea-Bissau', aliases: [] },
    { key: 'e', name: 'Penguinland', aliases: [] },
  ];
  test('prefix before word-prefix before substring', () => {
    const keys = suggest('guin', list).map((c) => c.key);
    expect(keys.slice(0, 2)).toEqual(['a', 'd']);
    expect(keys.indexOf('e')).toBe(keys.length - 1);
    expect(keys).toHaveLength(5);
  });
  test('limit respected', () => {
    expect(suggest('guin', list, 2)).toHaveLength(2);
  });
  test('exclude respected', () => {
    expect(suggest('guin', list, 6, ['a']).map((c) => c.key)).not.toContain('a');
  });
  test('empty query returns []', () => {
    expect(suggest('', list)).toEqual([]);
    expect(suggest('  ', list)).toEqual([]);
  });
  test('matches aliases', () => {
    expect(suggest('ivory', COUNTRIES).map((c) => c.key)).toContain("côte d'ivoire");
  });
});

describe('similarity', () => {
  test('identical -> 100, disjoint -> 0', () => {
    const m = { forest: 0.6, desert: 0.4 };
    expect(similarity(m, m)).toBe(100);
    expect(similarity({ a: 1 }, { b: 1 })).toBe(0);
  });
  test('partial overlap', () => {
    expect(similarity({ a: 0.5, b: 0.5 }, { a: 0.25, c: 0.75 })).toBe(25);
  });
  test('symmetric', () => {
    const a = { x: 0.7, y: 0.3 };
    const b = { x: 0.2, y: 0.5, z: 0.3 };
    expect(similarity(a, b)).toBe(similarity(b, a));
  });
});

describe('sizeDiff', () => {
  test('percentages either way, × for 10 times or more, same within 5%', () => {
    expect(sizeDiff(100, 145)).toEqual({ dir: 'bigger', pct: 45, times: null });
    expect(sizeDiff(200, 110)).toEqual({ dir: 'smaller', pct: 45, times: null });
    expect(sizeDiff(100, 103)).toEqual({ dir: 'same', pct: 0, times: null });
    expect(sizeDiff(100, 950)).toEqual({ dir: 'bigger', pct: 850, times: null });
    expect(sizeDiff(100, 1250)).toMatchObject({ dir: 'bigger', times: 12.5 });
    expect(sizeDiff(21.8, 17_098_246).times).toBe(784323);
    expect(sizeDiff(17_098_246, 21.8)).toEqual({ dir: 'smaller', pct: 99, times: null });
    expect(sizeDiff(0, 100).dir).toBe('same');
  });
  test('text', () => {
    expect(sizeDiffText(sizeDiff(100, 145))).toBe('45% bigger');
    expect(sizeDiffText(sizeDiff(200, 110))).toBe('45% smaller');
    expect(sizeDiffText(sizeDiff(100, 1250))).toBe('12.5× bigger');
    expect(sizeDiffText(sizeDiff(21.8, 17_098_246))).toBe('784,323× bigger');
    expect(sizeDiffText(sizeDiff(100, 100))).toBe('about the same size');
  });
});

describe('areaHint', () => {
  test('bigger / smaller / same', () => {
    expect(areaHint(100, 200)).toBe('bigger');
    expect(areaHint(200, 100)).toBe('smaller');
    expect(areaHint(100, 100)).toBe('same');
  });
  test('5% band', () => {
    expect(areaHint(100, 105)).toBe('same');
    expect(areaHint(100, 106)).toBe('bigger');
    expect(areaHint(100, 95)).toBe('same');
    expect(areaHint(100, 94)).toBe('smaller');
  });
  test('zero / undefined -> same', () => {
    expect(areaHint(0, 100)).toBe('same');
    expect(areaHint(100, 0)).toBe('same');
    expect(areaHint(undefined, 100)).toBe('same');
    expect(areaHint(100, undefined)).toBe('same');
  });
});

describe('applyGuess', () => {
  test('win', () => {
    const g = applyGuess(newGame('2024-01-01'), 'x', 'x');
    expect(g.status).toBe('won');
    expect(g.guesses).toEqual(['x']);
  });
  test('wrong guess keeps playing', () => {
    expect(applyGuess(newGame('d'), 'a', 'x').status).toBe('playing');
  });
  test('loss on 10th wrong guess', () => {
    let g = newGame('d');
    for (let i = 0; i < GUESS_LIMIT; i += 1) {
      expect(g.status).toBe('playing');
      g = applyGuess(g, `w${i}`, 'x');
    }
    expect(g.status).toBe('lost');
    expect(g.guesses).toHaveLength(10);
  });
  test('correct 10th guess is a win', () => {
    let g = newGame('d');
    for (let i = 0; i < GUESS_LIMIT - 1; i += 1) g = applyGuess(g, `w${i}`, 'x');
    g = applyGuess(g, 'x', 'x');
    expect(g.status).toBe('won');
    expect(g.guesses).toHaveLength(10);
  });
  test('duplicate guess is a no-op', () => {
    const g = applyGuess(newGame('d'), 'a', 'x');
    expect(applyGuess(g, 'a', 'x')).toBe(g);
  });
  test('guesses after game over are no-ops', () => {
    const won = applyGuess(newGame('d'), 'x', 'x');
    expect(applyGuess(won, 'y', 'x')).toBe(won);
    let lost = newGame('d');
    for (let i = 0; i < GUESS_LIMIT; i += 1) lost = applyGuess(lost, `w${i}`, 'x');
    expect(applyGuess(lost, 'x', 'x')).toBe(lost);
  });
  test('null guess is a no-op', () => {
    const g = newGame('d');
    expect(applyGuess(g, null, 'x')).toBe(g);
  });
  test('does not mutate input', () => {
    const g = newGame('d');
    applyGuess(g, 'a', 'x');
    expect(g.guesses).toEqual([]);
  });
});

describe('recordResult / displayStreak', () => {
  const won = (date, n = 3) => ({ date, status: 'won', guesses: Array(n).fill('g') });
  const lost = (date) => ({ date, status: 'lost', guesses: Array(10).fill('g') });

  test('first win', () => {
    const s = recordResult(emptyStats(), won('2024-05-01', 4));
    expect(s).toMatchObject({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: '2024-05-01', lastWon: '2024-05-01' });
    expect(s.distribution).toEqual({ 4: 1 });
  });
  test('streak continues on consecutive days, including across month end', () => {
    let s = recordResult(emptyStats(), won('2024-02-28'));
    s = recordResult(s, won('2024-02-29'));
    s = recordResult(s, won('2024-03-01'));
    expect(s.currentStreak).toBe(3);
    expect(s.maxStreak).toBe(3);
  });
  test('resets after a loss but keeps max', () => {
    let s = recordResult(emptyStats(), won('2024-05-01'));
    s = recordResult(s, won('2024-05-02'));
    s = recordResult(s, lost('2024-05-03'));
    expect(s.currentStreak).toBe(0);
    expect(s.maxStreak).toBe(2);
    expect(s.played).toBe(3);
    expect(s.wins).toBe(2);
    s = recordResult(s, won('2024-05-04'));
    expect(s.currentStreak).toBe(1);
  });
  test('win after a gap restarts streak at 1', () => {
    let s = recordResult(emptyStats(), won('2024-05-01'));
    s = recordResult(s, won('2024-05-03'));
    expect(s.currentStreak).toBe(1);
  });
  test('displayStreak resets after missed day', () => {
    const s = recordResult(emptyStats(), won('2024-05-01'));
    expect(displayStreak(s, '2024-05-01')).toBe(1);
    expect(displayStreak(s, '2024-05-02')).toBe(1);
    expect(displayStreak(s, '2024-05-03')).toBe(0);
    expect(displayStreak(emptyStats(), '2024-05-03')).toBe(0);
  });
  test('same date twice is a no-op', () => {
    const s = recordResult(emptyStats(), won('2024-05-01'));
    expect(recordResult(s, won('2024-05-01'))).toBe(s);
  });
  test('distribution counts', () => {
    let s = recordResult(emptyStats(), won('2024-05-01', 3));
    s = recordResult(s, won('2024-05-02', 3));
    s = recordResult(s, won('2024-05-03', 5));
    s = recordResult(s, lost('2024-05-04'));
    expect(s.distribution).toEqual({ 3: 2, 5: 1 });
  });
  test('playing game is a no-op', () => {
    const s = emptyStats();
    expect(recordResult(s, newGame('2024-05-01'))).toBe(s);
  });
});

describe('shareText', () => {
  const rows = [
    { score: 10, correct: false },
    { score: 50, correct: false },
    { score: 80, correct: false },
    { score: 100, correct: true },
  ];
  test('win', () => {
    const t = shareText({ date: '2024-01-02', status: 'won', rows });
    expect(t).toContain('#2');
    expect(t).toContain('4/10');
    expect(t).toContain('░▒▓█');
  });
  test('loss', () => {
    const t = shareText({ date: '2024-01-02', status: 'lost', rows: rows.slice(0, 3) });
    expect(t).toContain('X/10');
    expect(t).toContain('░▒▓');
  });
  test('block thresholds', () => {
    expect(scoreSquare(33, false)).toBe('░');
    expect(scoreSquare(34, false)).toBe('▒');
    expect(scoreSquare(66, false)).toBe('▒');
    expect(scoreSquare(67, false)).toBe('▓');
    expect(scoreSquare(99, false)).toBe('▓');
    expect(scoreSquare(100, true)).toBe('█');
  });
  test('no country names', () => {
    const t = shareText({ date: '2024-01-02', status: 'won', rows });
    for (const c of COUNTRIES) {
      if (c.name.length > 3) expect(t.toLowerCase()).not.toContain(c.name.toLowerCase());
    }
  });
});

describe('persistence', () => {
  const GAME = 'biomedle:v2:game';
  const STATS = 'biomedle:v2:stats';

  test('saved game for today is returned', () => {
    const st = fakeStorage();
    const g = { date: '2024-05-01', guesses: ['a'], status: 'playing' };
    saveGame(st, g);
    expect(loadGame(st, '2024-05-01')).toEqual(g);
  });
  test('with an answer, a save for a different answer or with no answer gives a fresh game', () => {
    const st = fakeStorage();
    saveGame(st, { date: '2024-05-01', answer: 'peru', guesses: ['a'], status: 'won' });
    expect(loadGame(st, '2024-05-01', 'peru')).toMatchObject({ answer: 'peru', status: 'won' });
    expect(loadGame(st, '2024-05-01', 'chad')).toEqual(newGame('2024-05-01', 'chad'));
    saveGame(st, { date: '2024-05-01', guesses: ['a'], status: 'lost' });
    expect(loadGame(st, '2024-05-01', 'peru')).toEqual({ date: '2024-05-01', answer: 'peru', guesses: [], status: 'playing' });
  });
  test('saved game from yesterday gives fresh game', () => {
    const st = fakeStorage();
    saveGame(st, { date: '2024-04-30', guesses: ['a'], status: 'playing' });
    expect(loadGame(st, '2024-05-01')).toEqual(newGame('2024-05-01'));
  });
  test('corrupt JSON gives fresh game', () => {
    const st = fakeStorage({ [GAME]: '{not json' });
    expect(loadGame(st, '2024-05-01')).toEqual(newGame('2024-05-01'));
  });
  test('structurally invalid saved game gives fresh game', () => {
    const st = fakeStorage({ [GAME]: JSON.stringify({ date: '2024-05-01', guesses: 'x', status: 'playing' }) });
    expect(loadGame(st, '2024-05-01')).toEqual(newGame('2024-05-01'));
  });
  test('legacy SCORES key removed', () => {
    const st = fakeStorage({ SCORES: '[1,2]' });
    loadGame(st, '2024-05-01');
    expect(st.getItem('SCORES')).toBeNull();
  });
  test('stats default to emptyStats and round-trip', () => {
    const st = fakeStorage();
    expect(loadStats(st)).toEqual(emptyStats());
    const s = { ...emptyStats(), played: 2, wins: 1 };
    saveStats(st, s);
    expect(loadStats(st)).toEqual(s);
  });
  test('partial or corrupt stats fall back to defaults', () => {
    expect(loadStats(fakeStorage({ [STATS]: JSON.stringify({ played: 5 }) }))).toEqual({ ...emptyStats(), played: 5 });
    expect(loadStats(fakeStorage({ [STATS]: 'garbage' }))).toEqual(emptyStats());
  });
});
