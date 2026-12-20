import { ANSWER_POOL, COUNTRIES, EXCLUDED_ANSWERS } from './countries';
import {
  GUESS_LIMIT,
  STORAGE_KEY,
  applyGuess,
  dateKey,
  findCountry,
  getDailyCountry,
  loadGame,
  newGame,
  saveGame,
  suggestCountries,
  toChartData,
} from './gameLogic';

const day = (iso) => new Date(`${iso}T12:00:00Z`);

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    data,
  };
}

describe('daily country', () => {
  test('is the same all day (UTC) and for everyone', () => {
    const a = getDailyCountry(new Date('2027-01-05T00:00:01Z'));
    const b = getDailyCountry(new Date('2027-01-05T23:59:59Z'));
    expect(a.key).toBe(b.key);
  });

  test('does not repeat until the whole pool is used', () => {
    const start = Date.UTC(2027, 0, 1);
    const firstDay = Math.floor(start / 86400000);
    const cycleStart = firstDay - (firstDay % ANSWER_POOL.length);
    const seen = new Set();
    for (let i = 0; i < ANSWER_POOL.length; i += 1) {
      seen.add(getDailyCountry(new Date((cycleStart + i) * 86400000)).key);
    }
    expect(seen.size).toBe(ANSWER_POOL.length);
  });

  test('old seed collision dates now get different countries', () => {
    // The old seed joined year+month+day, so these two dates collided.
    expect(getDailyCountry(day('2027-02-11')).key).not.toBe(getDailyCountry(day('2027-12-01')).key);
  });

  test('only picks countries that have data and are not excluded', () => {
    const byKey = new Map(COUNTRIES.map((c) => [c.key, c]));
    ANSWER_POOL.forEach((key) => {
      expect(byKey.get(key).hasData).toBe(true);
      expect(EXCLUDED_ANSWERS).not.toContain(key);
    });
  });
});

describe('finding countries', () => {
  test('matches display names case-insensitively and trims spaces', () => {
    expect(findCountry('  united  Arab emirates ').key).toBe('united arab emirates');
    expect(findCountry("Côte d'Ivoire").key).toBe("côte d'ivoire");
  });

  test('returns null for unknown input', () => {
    expect(findCountry('atlantis')).toBeNull();
    expect(findCountry('')).toBeNull();
    expect(findCountry(undefined)).toBeNull();
  });

  test('russia maps to its database key', () => {
    expect(findCountry('Russia').dbKey).toBe('russian federation');
  });

  test('suggests at most five names', () => {
    expect(suggestCountries('a').length).toBe(5);
    expect(suggestCountries('ukr')).toEqual(['Ukraine']);
    expect(suggestCountries('')).toEqual([]);
  });
});

describe('guessing', () => {
  const g = (key) => ({ key, name: key, area: 1, chart: null });

  test('a correct guess wins and stops further guesses', () => {
    let s = applyGuess(newGame(), g('france'), 'peru');
    s = applyGuess(s, g('peru'), 'peru');
    expect(s.status).toBe('won');
    expect(applyGuess(s, g('chile'), 'peru')).toBe(s);
  });

  test('winning on the last guess is a win, not a loss', () => {
    let s = newGame();
    for (let i = 0; i < GUESS_LIMIT - 1; i += 1) s = applyGuess(s, g(`c${i}`), 'peru');
    expect(s.status).toBe('playing');
    s = applyGuess(s, g('peru'), 'peru');
    expect(s.status).toBe('won');
  });

  test('running out of guesses loses', () => {
    let s = newGame();
    for (let i = 0; i < GUESS_LIMIT; i += 1) s = applyGuess(s, g(`c${i}`), 'peru');
    expect(s.status).toBe('lost');
    expect(s.guesses.length).toBe(GUESS_LIMIT);
  });

  test('repeat guesses are ignored', () => {
    const s = applyGuess(newGame(), g('france'), 'peru');
    expect(applyGuess(s, g('france'), 'peru')).toBe(s);
  });
});

describe('saving', () => {
  test('restores today\'s game, including a win', () => {
    const storage = memoryStorage();
    const state = { ...newGame(day('2027-03-01')), status: 'won', guesses: [{ key: 'peru' }] };
    saveGame(storage, state);
    expect(loadGame(storage, day('2027-03-01'))).toEqual(state);
  });

  test('starts fresh on a new day', () => {
    const storage = memoryStorage();
    saveGame(storage, { ...newGame(day('2027-03-01')), guesses: [{ key: 'peru' }] });
    const next = loadGame(storage, day('2027-03-02'));
    expect(next).toEqual(newGame(day('2027-03-02')));
  });

  test('ignores corrupt saves and old-format saves', () => {
    expect(loadGame(memoryStorage({ [STORAGE_KEY]: '{bad json' }), day('2027-03-01')).guesses).toEqual([]);
    expect(loadGame(memoryStorage({ SCORES: '{"scores":[1,2,3]}' }), day('2027-03-01')).guesses).toEqual([]);
  });

  test('dateKey uses UTC', () => {
    expect(dateKey(new Date('2027-03-01T23:30:00-08:00'))).toBe('2027-03-02');
  });
});

describe('chart data', () => {
  test('converts an API item', () => {
    const chart = toChartData({
      country: 'ukraine',
      total_area: 598637506463.68,
      eco_data: { 'Temperate Conifer Forests': 0.06, Unknown: 0.94 },
    }, 'Ukraine');
    expect(chart.name).toBe('Ukraine');
    expect(chart.total_area).toBe(598638);
    expect(chart.labels).toEqual(['Temperate Conifer Forests', 'Unknown']);
    expect(chart.datasets[0].backgroundColor).toEqual(['#92BA71', '#999999']);
  });

  test('returns null for missing data', () => {
    expect(toChartData(null)).toBeNull();
    expect(toChartData({ country: 'x' })).toBeNull();
  });
});
