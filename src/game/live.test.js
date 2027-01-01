import { ANSWER_POOL } from './answerPool';
import { answerFor, emptyStats, loadStats, newerGame, saveGame, savedLiveGame } from './logic';
import { archiveGames, loadArchiveGame, saveArchiveGame } from './archive';
import { latestLiveGame, loadLiveGame, startToday } from './live';

const MON = '2027-01-04';
const TUE = '2027-01-05';
const WED = '2027-01-06';
const storage = () => {
  const data = {};
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; }, removeItem: (k) => { delete data[k]; } };
};
const game = (date, guesses, status = 'playing', hard = false) => ({
  date, answer: answerFor(date, ANSWER_POOL, hard), guesses, status, ...(hard ? { hard: true } : {}),
});
// Never the answer on the days used here.
const WRONG = ['brazil', 'kenya', 'japan', 'peru', 'chad'].filter((k) => ![MON, TUE, WED].some((d) => [false, true].some((h) => answerFor(d, ANSWER_POOL, h) === k)));

describe.each([false, true])('after midnight (hard: %s)', (hard) => {
  const mode = { hard };
  test('a game with guesses carries over for a day', () => {
    const s = storage();
    const g = game(MON, WRONG.slice(0, 2), 'playing', hard);
    saveGame(s, g, mode);
    expect(loadLiveGame(s, TUE, mode)).toEqual(g);
  });
  test('two days later it is in the archive and the new puzzle opens', () => {
    const s = storage();
    const g = game(MON, WRONG.slice(0, 2), 'playing', hard);
    saveGame(s, g, mode);
    expect(loadLiveGame(s, WED, mode)).toMatchObject({ date: WED, guesses: [] });
    expect(loadArchiveGame(s, MON, g.answer, mode)).toEqual(g);
  });
  test('finished and untouched games give way to the new puzzle and are not archived', () => {
    for (const g of [game(MON, WRONG.slice(0, 1), 'won', hard), game(MON, [], 'playing', hard)]) {
      const s = storage();
      saveGame(s, g, mode);
      expect(loadLiveGame(s, TUE, mode)).toMatchObject({ date: TUE, guesses: [] });
      expect(archiveGames(s, mode)).toEqual([]);
    }
  });
});

test('skipping keeps an archive copy that is further along', () => {
  const s = storage();
  const done = game(MON, WRONG.slice(0, 3), 'won');
  saveArchiveGame(s, done);
  expect(startToday(s, game(MON, WRONG.slice(0, 1)), TUE)).toMatchObject({ date: TUE, guesses: [] });
  expect(loadArchiveGame(s, MON, done.answer)).toEqual(done);
});

test('a save played against another answer is not carried over', () => {
  const s = storage();
  saveGame(s, { ...game(MON, WRONG.slice(0, 2)), answer: WRONG[0] });
  expect(loadLiveGame(s, TUE)).toMatchObject({ date: TUE, guesses: [] });
  expect(archiveGames(s)).toEqual([]);
});

describe('two tabs', () => {
  test('a finished game is never replaced by an unfinished one', () => {
    const s = storage();
    const won = game(MON, [WRONG[0]], 'won');
    saveGame(s, won);
    saveGame(s, game(MON, WRONG.slice(0, 3)));
    expect(savedLiveGame(s)).toEqual(won);
  });
  test('the other tab’s progress or later puzzle is picked up; an older one is not', () => {
    const s = storage();
    const mine = game(MON, WRONG.slice(0, 1));
    expect(latestLiveGame(s, mine, MON)).toBe(mine);
    const ahead = game(MON, WRONG.slice(0, 2));
    saveGame(s, ahead);
    expect(latestLiveGame(s, mine, MON)).toEqual(ahead);
    const today = game(TUE, []);
    saveGame(s, today);
    expect(latestLiveGame(s, mine, TUE)).toEqual(today);
    expect(latestLiveGame(s, game(WED, []), WED)).toMatchObject({ date: WED });
    expect(latestLiveGame(s, mine, MON)).toBe(mine); // dated after today: a wrong clock, not progress
  });
  test('a finished game in this tab stands', () => {
    const won = game(MON, [WRONG[0]], 'won');
    expect(newerGame(won, game(MON, WRONG.slice(0, 3), 'lost'))).toBe(won);
  });
});

test('damaged saves are ignored', () => {
  const s = storage();
  for (const bad of ['null', '[]', '7', '{', JSON.stringify({ ...game(TUE, []), guesses: [null] }), JSON.stringify({ ...game(TUE, []), status: 'x' })]) {
    s.data['biomedle:v2:game'] = bad;
    expect(loadLiveGame(s, TUE)).toEqual(game(TUE, []));
  }
  for (const bad of ['null', '[]', '7', '{', '{"played":"x","wins":null,"maxStreak":{},"lastWon":"yesterday","distribution":{"2":"x","x":1}}']) {
    s.data['biomedle:v2:stats'] = bad;
    expect(loadStats(s)).toEqual(emptyStats());
  }
});
