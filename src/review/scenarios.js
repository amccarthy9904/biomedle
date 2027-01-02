// Review lab scenarios: each one puts the browser's saved data into a known state and opens a page, so a feature
// can be looked at (npm run review, then /biomedle/demo) or tested (npm run test:e2e) without playing to that
// point. Development server only; production builds leave this folder out.
//
// Adding a feature? Add at least one scenario here showing it, and a test in e2e/ that opens it with
// /biomedle/demo?scenario=<id>. See README "Review lab".
import { ANSWER_POOL } from '../game/answerPool';
import { COUNTRY_BY_KEY } from '../game/countries';
import { CONTINENTS, CONTINENT_COUNTRIES, CONTINENT_OF } from '../game/continents';
import { answerFor, dateKey, emptyStats, todayKey } from '../game/logic';
import { lastArchiveDate } from '../game/archive';
import { ACHIEVEMENTS_KEY, earnedIds, emptyProgress } from '../game/achievements';
import { ISLAND_MAPS } from '../game/islandMaps';
import { DEFAULT_SETTINGS, SETTINGS_KEY } from '../game/settings';

const K = {
  game: 'biomedle:v2:game',
  stats: 'biomedle:v2:stats',
  archive: 'biomedle:v2:archive',
  hardGame: 'biomedle:v2:hard:game',
  hardStats: 'biomedle:v2:hard:stats',
  hardArchive: 'biomedle:v2:hard:archive',
  seenHelp: 'biomedle:v2:seenHelp',
  achievements: ACHIEVEMENTS_KEY,
  settings: SETTINGS_KEY,
};

const DAY_MS = 86400000;
const shift = (key, days) => dateKey(new Date(Date.parse(`${key}T00:00:00Z`) + days * DAY_MS));

export const countryName = (k) => COUNTRY_BY_KEY.get(k)?.name || k;

/** Dates and answers the scenarios and the lab page use. */
export function reviewContext(today = todayKey()) {
  const yesterday = lastArchiveDate(today);
  const ctx = {
    today,
    yesterday,
    answer: answerFor(today, ANSWER_POOL),
    hardAnswer: answerFor(today, ANSWER_POOL, true),
    yesterdayAnswer: answerFor(yesterday, ANSWER_POOL),
    yesterdayHardAnswer: answerFor(yesterday, ANSWER_POOL, true),
  };
  // Wrong guesses for any of today's or yesterday's puzzles: big, small and mid-sized countries.
  const avoid = new Set([ctx.answer, ctx.hardAnswer, ctx.yesterdayAnswer, ctx.yesterdayHardAnswer]);
  ctx.wrong = ['brazil', 'norway', 'kenya', 'japan', 'chad', 'peru', 'india', 'egypt', 'canada', 'poland', 'mali',
    'iceland', 'cuba', 'nepal', 'chile'].filter((k) => !avoid.has(k));
  ctx.continent = CONTINENT_OF.get(ctx.answer);
  return ctx;
}

// ---- helpers ----

// Faults the review server acts out (reviewFaults in vite.config.js): new-version, map-fail-once, map-fail,
// storage-blocked, storage-full.
const setFault = (name) => {
  document.cookie = `biomedle_review=${name}; path=/; max-age=${name ? 600 : 0}`;
};

function reset(s, { settings = {}, seenHelp = true } = {}) {
  Object.values(K).forEach((k) => s.removeItem(k));
  setFault('');
  s.setItem(K.settings, JSON.stringify({ ...DEFAULT_SETTINGS, ...settings }));
  if (seenHelp) s.setItem(K.seenHelp, '1');
}

const put = (s, key, value) => s.setItem(key, JSON.stringify(value));

const game = (date, answer, guesses, status, hard = false) => ({
  date, answer, guesses, status, ...(hard ? { hard: true } : {}),
});

function withUnlocked(p, maxStreak, today) {
  const unlocked = {};
  for (const id of earnedIds(p, maxStreak)) unlocked[id] = today;
  return { ...p, unlocked };
}

const statsWith = (o) => ({ ...emptyStats(), ...o });

// ---- scenarios ----
// { id, group, label, about, setup(storage, ctx) => path to open (default /biomedle) }

export const SCENARIOS = [
  // Basics
  {
    id: 'first-visit',
    group: 'Basics',
    label: 'First visit',
    about: 'Nothing saved. The intro window (biome donut, 10 tries) opens over today’s puzzle.',
    setup: (s) => reset(s, { seenHelp: false }),
  },
  {
    id: 'first-visit-hard',
    group: 'Basics',
    label: 'Intro in hard mode',
    about: 'First visit with hard mode already on: the donut says 6 tries.',
    setup: (s) => reset(s, { seenHelp: false, settings: { hardMode: true } }),
  },
  {
    id: 'fresh-day',
    group: 'Basics',
    label: 'New day, no guesses',
    about: 'A returning player before their first guess: empty guess list and 10 pips.',
    setup: (s) => reset(s),
  },
  {
    id: 'help-window',
    group: 'Basics',
    label: 'Help window',
    about: 'Press the ? button. The green 0–100% scale sits right under Biome match, and Size comes after it.',
    setup: (s) => reset(s),
  },
  {
    id: 'mid-game',
    group: 'Basics',
    label: 'Mid-game, 3 guesses',
    about: 'Three wrong guesses with match scores and bigger/smaller hints. Make a guess to see the animation.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 3), 'playing'));
    },
  },
  {
    id: 'legend-short-names',
    group: 'Basics',
    label: 'Short biome names',
    about: 'Past puzzle with four biomes. The legend, slice cards and guess bars use the short names (Tropical pine forests, not Tropical & Subtropical Coniferous Forests).',
    setup: (s) => { reset(s); return '/biomedle?date=2026-11-20'; },
  },
  {
    id: 'last-guess',
    group: 'Basics',
    label: 'One guess left',
    about: 'Nine wrong guesses.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 9), 'playing'));
    },
  },
  {
    id: 'won-today',
    group: 'Basics',
    label: 'Won today',
    about: 'Solved in 4: result panel with the map, Share, Statistics and the countdown.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, [...c.wrong.slice(0, 3), c.answer], 'won'));
      put(s, K.stats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 4: 1 } }));
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 1, guesses: 4, solved: [c.answer], seen: { [`live:${c.today}`]: 1 } }, 1, c.today));
    },
  },
  {
    id: 'lost-today',
    group: 'Basics',
    label: 'Lost today',
    about: 'Ten wrong guesses: “Out of guesses” and the answer.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 10), 'lost'));
      put(s, K.stats, statsWith({ played: 1, lastCompleted: c.today }));
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), guesses: 10, seen: { [`live:${c.today}`]: 1 } }, 0, c.today));
    },
  },
  {
    id: 'sand-animation',
    group: 'Basics',
    label: 'Guess animation',
    about: 'Quick mode off. Make any wrong guess: the map falls into its chart, then the match % and size line count up.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 1), 'playing'));
    },
  },
  {
    id: 'new-version',
    group: 'Basics',
    label: 'Old tab, newer version live',
    about: 'Mid-game. Switch to another browser tab and back: the page reloads once and the three guesses are still there. It doesn’t reload if a guess is half typed.',
    setup: (s, c) => {
      reset(s);
      window.sessionStorage.removeItem('biomedle:update-reload');
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 3), 'playing'));
      setFault('new-version');
    },
  },
  {
    id: 'map-retry',
    group: 'Basics',
    label: 'Map fails once',
    about: 'Lost game whose map fails to load the first time: “Loading map…” for about 1.5 seconds, then the map.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 10), 'lost'));
      setFault('map-fail-once');
    },
  },
  {
    id: 'map-unavailable',
    group: 'Basics',
    label: 'Map keeps failing',
    about: 'The map fails twice and there is no newer version: “Map unavailable right now”.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 10), 'lost'));
      setFault('map-fail');
    },
  },
  {
    id: 'carried-over',
    group: 'Basics',
    label: 'Past midnight, game unfinished',
    about: 'Yesterday’s puzzle with 3 guesses stays open, with a bar saying a new one is out. Finish it: it counts for yesterday (streak 4 → 5) and the result offers today’s puzzle. “Skip to today’s” moves it to the archive as in progress.',
    setup: (s, c) => {
      reset(s);
      const before = shift(c.yesterday, -1);
      put(s, K.game, game(c.yesterday, c.yesterdayAnswer, c.wrong.slice(0, 3), 'playing'));
      put(s, K.stats, statsWith({ played: 4, wins: 4, currentStreak: 4, maxStreak: 4, lastCompleted: before, lastWon: before, distribution: { 3: 4 } }));
    },
  },
  {
    id: 'day-change',
    group: 'Basics',
    label: 'Countdown to midnight Eastern',
    about: 'Won today. “Next country in” counts down to midnight US Eastern time (9 PM Pacific), when the new puzzle opens by itself.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, [c.answer], 'won'));
      put(s, K.stats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 1: 1 } }));
    },
  },
  {
    id: 'two-tabs',
    group: 'Basics',
    label: 'Two tabs',
    about: 'One guess made. Duplicate the tab, then guess in either one: the other follows, and a win counts once.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 1), 'playing'));
    },
  },
  {
    id: 'country-names',
    group: 'Basics',
    label: 'Short country names',
    about: 'These all work as guesses: UAE, PNG, NZ, CAR, St Lucia, St Kitts, St Vincent, The Gambia, Democratic Republic of Congo.',
    setup: (s) => reset(s),
  },
  {
    id: 'guess-button',
    group: 'Basics',
    label: 'Guess button takes the highlighted country',
    about: 'Type “united”, press the down arrow to another country, then click Guess: the highlighted country is guessed, the same as Enter.',
    setup: (s) => reset(s, { settings: { quickMode: true } }),
  },
  {
    id: 'kosovo',
    group: 'Basics',
    label: 'Kosovo can be guessed',
    about: 'Type “Kosova” or “Kosovo” and guess it: it counts as its own country, next to Serbia, which is guessed already. It can be the daily answer from 2027-03-22.',
    setup: (s, c) => {
      reset(s, { settings: { quickMode: true } });
      if (c.answer !== 'serbia') put(s, K.game, game(c.today, c.answer, ['serbia'], 'playing'));
    },
  },
  {
    id: 'small-islands',
    group: 'Basics',
    label: 'Small islands come up less often',
    about: 'The answers for two years from 2027-03-22. 19 small islands (bold) come up a quarter as often as other countries, and nothing repeats within 30 days.',
    setup: (s) => { reset(s); return '/biomedle/demo?schedule=1'; },
  },
  ...Object.keys(ISLAND_MAPS).map((key) => ({
    id: `island-map-${key.split(/[ ,]/)[0]}`,
    group: 'Island maps',
    label: countryName(key),
    about: 'A past puzzle, solved: enlarged islands with their names on the map, and a note in the caption.',
    setup: (s, c) => {
      reset(s);
      let date = c.yesterday;
      while (answerFor(date, ANSWER_POOL) !== key) date = shift(date, -1);
      put(s, K.archive, { [date]: game(date, key, [key], 'won') });
      return `/biomedle?date=${date}`;
    },
  })),
  {
    id: 'dialog-focus',
    group: 'Basics',
    label: 'Keyboard stays in dialogs',
    about: 'Open Settings and keep pressing Tab, or Shift+Tab: focus goes round inside the dialog and never reaches the page behind. Escape closes it and returns to the Settings button.',
    setup: (s) => reset(s),
  },

  // Problems
  {
    id: 'bad-saves',
    group: 'Problems',
    label: 'Damaged saved data',
    about: 'Saved game, stats and archive hold nonsense: today’s puzzle opens as new, and Statistics shows zeros.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, { date: c.today, answer: c.answer, guesses: [null, 7], status: 'playing' });
      put(s, K.stats, { played: 'many', wins: null, maxStreak: {}, lastWon: 'yesterday', distribution: null });
      put(s, K.archive, { [c.yesterday]: { status: 'won' }, x: null });
    },
  },
  {
    id: 'storage-blocked',
    group: 'Problems',
    label: 'Storage blocked',
    about: 'The browser refuses all access to saved data. The game still plays; nothing is remembered after a reload.',
    setup: (s) => { reset(s); setFault('storage-blocked'); },
  },
  {
    id: 'storage-full',
    group: 'Problems',
    label: 'Storage full',
    about: 'Saving fails but reading works. The game still plays, and a win shows in Statistics until a reload.',
    setup: (s) => { reset(s); setFault('storage-full'); },
  },
  {
    id: 'app-error',
    group: 'Problems',
    label: 'Page error',
    about: 'What players see if the page itself fails: a message and Reload instead of a blank page. Here it fails again each time; go back to leave.',
    setup: (s) => { reset(s); return '/biomedle/demo?crash=1'; },
  },
  {
    id: 'not-found',
    group: 'Problems',
    label: 'Unknown address',
    about: '/does-not-exist: “Page not found” with links, instead of silently opening the game. The page tells search engines not to list it.',
    setup: (s) => { reset(s); return '/does-not-exist'; },
  },
  {
    id: 'not-found-biome',
    group: 'Problems',
    label: 'Unknown biome',
    about: '/biomes/foo: the same page.',
    setup: (s) => { reset(s); return '/biomes/foo'; },
  },
  {
    id: 'old-address',
    group: 'Problems',
    label: 'Amplify’s own address',
    about: 'Opens yesterday’s puzzle at main.d1rbj0a51lsgkl.localhost, which stands in for main.d1rbj0a51lsgkl.amplifyapp.com. It moves to the main address and keeps the page and date.',
    setup: (s, c) => { reset(s); return `http://main.d1rbj0a51lsgkl.localhost:${window.location.port}/biomedle?date=${c.yesterday}`; },
  },
  {
    id: 'csp',
    group: 'Problems',
    label: 'Content security policy',
    about: 'Tries to add a plugin and a <base> tag pointing at another site, as injected code might: both are blocked.',
    setup: (s) => { reset(s); return '/biomedle/demo?csp=1'; },
  },

  // Statistics
  {
    id: 'stats-bars',
    group: 'Statistics',
    label: 'Clearer bars in Statistics',
    about: 'Today’s puzzle won in 3: open Statistics. The “Guesses needed” bars stand out from the window, today’s is in the accent color, and unfinished achievements show the whole length of their bar. Turn on Hard mode or the stronger contrast setting to compare.',
    setup: (s, c) => {
      reset(s);
      const stats = statsWith({
        played: 40, wins: 34, currentStreak: 5, maxStreak: 12, lastCompleted: c.today, lastWon: c.today,
        distribution: { 1: 1, 2: 3, 3: 8, 4: 10, 5: 7, 6: 5 },
      });
      put(s, K.stats, stats);
      put(s, K.hardStats, stats);
      put(s, K.game, game(c.today, c.answer, [...c.wrong.slice(0, 2), c.answer], 'won'));
      put(s, K.hardGame, game(c.today, c.hardAnswer, [...c.wrong.slice(0, 2), c.hardAnswer], 'won', true));
      const solved = CONTINENTS.map((x) => CONTINENT_COUNTRIES[x][0]);
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 34, guesses: 150, solved }, 12, c.today));
    },
  },
  {
    id: 'stats-history',
    group: 'Statistics',
    label: 'Player with history',
    about: '40 played, 5-day streak running: open Statistics (bar-chart icon).',
    setup: (s, c) => {
      reset(s);
      put(s, K.stats, statsWith({
        played: 40, wins: 34, currentStreak: 5, maxStreak: 12, lastCompleted: c.yesterday, lastWon: c.yesterday,
        distribution: { 1: 1, 2: 3, 3: 8, 4: 10, 5: 6, 6: 4, 7: 1, 9: 1 },
      }));
    },
    path: '/biomedle',
  },
  {
    id: 'streak-broken',
    group: 'Statistics',
    label: 'Missed a day',
    about: 'Last win was 3 days ago: Statistics shows a streak of 0 but keeps the best streak.',
    setup: (s, c) => {
      reset(s);
      const d = shift(c.today, -3);
      put(s, K.stats, statsWith({ played: 9, wins: 9, currentStreak: 9, maxStreak: 9, lastCompleted: d, lastWon: d, distribution: { 3: 9 } }));
    },
  },

  // Archive
  {
    id: 'archive-list',
    group: 'Archive',
    label: 'Archive list',
    about: 'Past puzzles with won, lost and in-progress entries.',
    setup: (s, c) => {
      reset(s);
      const d = (n) => shift(c.today, -n);
      const a = (n) => answerFor(d(n), ANSWER_POOL);
      put(s, K.archive, {
        [d(1)]: game(d(1), a(1), [a(1)], 'won'),
        [d(2)]: game(d(2), a(2), c.wrong.slice(0, 10), 'lost'),
        [d(4)]: game(d(4), a(4), c.wrong.slice(0, 2), 'playing'),
      });
      return '/biomedle/archive';
    },
  },
  {
    id: 'archive-game',
    group: 'Archive',
    label: 'Yesterday’s puzzle',
    about: 'An archive game: the Archive bar, and plays don’t touch stats.',
    setup: (s, c) => {
      reset(s);
      return `/biomedle?date=${c.yesterday}`;
    },
  },
  {
    id: 'date-invalid',
    group: 'Archive',
    label: 'Bad date link',
    about: '?date=2024-02-30: a notice, then today’s puzzle.',
    setup: (s) => { reset(s); return '/biomedle?date=2024-02-30'; },
  },
  {
    id: 'date-future',
    group: 'Archive',
    label: 'Future date link',
    about: '?date= a future day: “isn’t available yet”.',
    setup: (s, c) => { reset(s); return `/biomedle?date=${shift(c.today, 3)}`; },
  },
  {
    id: 'date-too-early',
    group: 'Archive',
    label: 'Before puzzle #1',
    about: '?date=2023-06-01: “no puzzle that early”.',
    setup: (s) => { reset(s); return '/biomedle?date=2023-06-01'; },
  },
  {
    id: 'legacy-link',
    group: 'Archive',
    label: 'Old /game link',
    about: 'An old shared /game?date= link redirects to /biomedle and keeps the date.',
    setup: (s, c) => { reset(s); return `/game?date=${c.yesterday}`; },
  },

  // Appearance
  {
    id: 'dark-greens',
    group: 'Appearance',
    label: 'Lighter greens in the dark theme',
    about: 'Brazil, Honduras and Hungary guessed: rainforest, tropical pine and temperate broadleaf are lighter in the bars. Guess again to see the repainted map in the animation. Switch to the light theme in Settings: the original greens come back.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, ['brazil', 'honduras', 'hungary'].filter((k) => k !== c.answer), 'playing'));
    },
  },
  {
    id: 'dark-greens-map',
    group: 'Appearance',
    label: 'Lighter greens on the map',
    about: 'A past puzzle, Honduras, solved: the map is repainted to match the chart. In the light theme only tropical pine changes, slightly, so it stands apart from the other dark greens.',
    setup: (s, c) => {
      reset(s);
      let date = c.yesterday;
      while (answerFor(date, ANSWER_POOL) !== 'honduras') date = shift(date, -1);
      put(s, K.archive, { [date]: game(date, 'honduras', ['honduras'], 'won') });
      return `/biomedle?date=${date}`;
    },
  },
  {
    id: 'colorblind-dark',
    group: 'Appearance',
    label: 'Colorblind palette in the guess bars',
    about: 'China, Cuba and Nepal guessed with Colorblind mode on: temperate conifer, mountain and flooded grasslands and mangroves are no longer near-black in the bars. The light theme and Hard mode use the same colors.',
    setup: (s, c) => {
      reset(s, { settings: { colorblind: true } });
      put(s, K.game, game(c.today, c.answer, ['china', 'cuba', 'nepal'].filter((k) => k !== c.answer), 'playing'));
    },
  },
  {
    id: 'colorblind-dark-map',
    group: 'Appearance',
    label: 'Lighter colorblind palette on the map',
    about: 'A past puzzle, Austria, solved with Colorblind mode on: map and chart use the lighter colors. Before, more than half of this map was very dark blue.',
    setup: (s, c) => {
      reset(s, { settings: { colorblind: true } });
      let date = c.yesterday;
      while (answerFor(date, ANSWER_POOL) !== 'austria') date = shift(date, -1);
      put(s, K.archive, { [date]: game(date, 'austria', ['austria'], 'won') });
      return `/biomedle?date=${date}`;
    },
  },
  {
    id: 'light',
    group: 'Appearance',
    label: 'Light theme',
    about: 'Mid-game in the light theme.',
    setup: (s, c) => {
      reset(s, { settings: { theme: 'light' } });
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 3), 'playing'));
    },
  },
  {
    id: 'colorblind',
    group: 'Appearance',
    label: 'Colorblind mode',
    about: 'Won game in the colorblind palette: charts, bars and the repainted map.',
    setup: (s, c) => {
      reset(s, { settings: { colorblind: true } });
      put(s, K.game, game(c.today, c.answer, [...c.wrong.slice(0, 3), c.answer], 'won'));
      put(s, K.stats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 4: 1 } }));
    },
  },
  {
    id: 'guess-markers',
    group: 'Appearance',
    label: 'Guess markers and pale biomes',
    about: 'Mongolia, Canada and Italy guessed. The markers for guesses left, above the guess box, have a clear outline. In the light theme a thin outline goes round bars, charts, maps and swatches, so yellow and the pale biomes don’t fade into white. Try Hard mode and the stronger contrast setting too.',
    setup: (s, c) => {
      reset(s, { settings: { theme: 'light' } });
      const guesses = ['mongolia', 'canada', 'italy'];
      put(s, K.game, game(c.today, c.answer, guesses.filter((k) => k !== c.answer), 'playing'));
      put(s, K.hardGame, game(c.today, c.hardAnswer, guesses.filter((k) => k !== c.hardAnswer), 'playing', true));
    },
  },
  {
    id: 'pale-map',
    group: 'Appearance',
    label: 'Pale biomes on a light map',
    about: 'A past puzzle, Mongolia, solved in the light theme: the yellow and pale parts of the map, chart and legend have an outline.',
    setup: (s, c) => {
      reset(s, { settings: { theme: 'light' } });
      let date = c.yesterday;
      while (answerFor(date, ANSWER_POOL) !== 'mongolia') date = shift(date, -1);
      put(s, K.archive, { [date]: game(date, 'mongolia', ['mongolia'], 'won') });
      return `/biomedle?date=${date}`;
    },
  },
  {
    id: 'control-outlines',
    group: 'Appearance',
    label: 'Clearer outlines',
    about: 'Puzzle won. Buttons, the main biome link and, in Settings, the switches and Dark/Light picker have a brighter outline; cards keep their faint one. Turn on Hard mode in Settings to see the guess box and the black theme. Switch to Light: same there.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, [...c.wrong.slice(0, 2), c.answer], 'won'));
    },
  },
  {
    id: 'high-contrast',
    group: 'Appearance',
    label: 'High contrast',
    about: 'Mid-game with high contrast on.',
    setup: (s, c) => {
      reset(s, { settings: { highContrast: true } });
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 3), 'playing'));
    },
  },
  {
    id: 'quick-mode',
    group: 'Appearance',
    label: 'Quick mode',
    about: 'Quick mode on: a guess shows its row straight away, with no animation.',
    setup: (s, c) => {
      reset(s, { settings: { quickMode: true } });
      put(s, K.game, game(c.today, c.answer, c.wrong.slice(0, 1), 'playing'));
    },
  },

  // Hard mode
  {
    id: 'hard-fresh',
    group: 'Hard mode',
    label: 'Hard mode, new day',
    about: 'Hard mode on: black and pink, 6 pips, its own country and its area.',
    setup: (s) => reset(s, { settings: { hardMode: true } }),
  },
  {
    id: 'hard-mid-game',
    group: 'Hard mode',
    label: 'Hard mode, 3 guesses',
    about: 'Match scores and bigger/smaller hints, and the size line in the animation, as in the normal game.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true } });
      put(s, K.hardGame, game(c.today, c.hardAnswer, c.wrong.slice(0, 3), 'playing', true));
    },
  },
  {
    id: 'hard-won',
    group: 'Hard mode',
    label: 'Hard mode, won',
    about: 'Result “Solved in 3/6 · Hard mode”; Share text says (hard mode); Statistics shows hard stats.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true } });
      put(s, K.hardGame, game(c.today, c.hardAnswer, [...c.wrong.slice(0, 2), c.hardAnswer], 'won', true));
      put(s, K.hardStats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 3: 1 } }));
    },
  },
  {
    id: 'hard-keep-colors',
    group: 'Hard mode',
    label: 'Hard mode, original colors',
    about: 'Hard mode color set to “Original colors”: the normal theme, still 6 guesses.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true, hardAccent: 'original' } });
      put(s, K.hardGame, game(c.today, c.hardAnswer, c.wrong.slice(0, 2), 'playing', true));
    },
  },
  {
    id: 'hard-accent',
    group: 'Hard mode',
    label: 'Hard mode, tundra blue',
    about: 'Hard mode with the Tundra color picked. Settings (gear) shows the color picker only while hard mode is on.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true, hardAccent: 'tundra' } });
      put(s, K.hardGame, game(c.today, c.hardAnswer, [...c.wrong.slice(0, 2), c.hardAnswer], 'won', true));
      put(s, K.hardStats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 3: 1 } }));
    },
  },
  {
    id: 'hard-buttons',
    group: 'Hard mode',
    label: 'Hard mode, button text',
    about: 'Mangroves pink, which had the hardest button text to read. Guess, Share result and the selected setting use the full color; hovering makes the button lighter. Try the other colors in Settings.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true, hardAccent: 'mangroves' } });
      put(s, K.hardGame, game(c.today, c.hardAnswer, c.wrong.slice(0, 2), 'playing', true));
    },
  },
  {
    id: 'hard-light',
    group: 'Hard mode',
    label: 'Hard mode, light theme',
    about: 'Hard mode with Appearance set to Light: white with a darker desert pink. Flip Dark/Light in Settings; both work in hard mode.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true, theme: 'light' } });
      put(s, K.hardGame, game(c.today, c.hardAnswer, c.wrong.slice(0, 3), 'playing', true));
    },
  },
  {
    id: 'hard-both-modes',
    group: 'Hard mode',
    label: 'Both puzzles today',
    about: 'Normal puzzle won, hard puzzle in progress. Flip Hard mode in Settings to switch; each keeps its own guesses.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: false } });
      put(s, K.game, game(c.today, c.answer, [c.wrong[0], c.answer], 'won'));
      put(s, K.stats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 2: 1 } }));
      put(s, K.hardGame, game(c.today, c.hardAnswer, c.wrong.slice(1, 3), 'playing', true));
    },
  },
  {
    id: 'hard-archive',
    group: 'Hard mode',
    label: 'Hard mode archive',
    about: 'With hard mode on, the archive serves the hard set: yesterday’s hard puzzle, and its own list statuses.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true } });
      put(s, K.hardArchive, {
        [c.yesterday]: game(c.yesterday, c.yesterdayHardAnswer, [c.wrong[0], c.yesterdayHardAnswer], 'won', true),
      });
      return `/biomedle?date=${c.yesterday}`;
    },
  },

  // Achievements
  {
    id: 'ach-new',
    group: 'Achievements',
    label: 'New player',
    about: 'No history. Win today’s puzzle for “First win”; Statistics lists one short row per achievement.',
    setup: (s) => reset(s),
  },
  {
    id: 'ach-continents',
    group: 'Achievements',
    label: 'One continent short',
    about: 'Countries solved on 5 continents, none on today’s. Win today’s puzzle for “Every continent”; the six per-continent rows then appear.',
    setup: (s, c) => {
      reset(s);
      const solved = CONTINENTS.filter((x) => x !== c.continent).map((x) => CONTINENT_COUNTRIES[x][0]);
      put(s, K.stats, statsWith({ played: 5, wins: 5, distribution: { 6: 5 } }));
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 5, guesses: 30, solved }, 0, c.today));
    },
  },
  {
    id: 'ach-big-win',
    group: 'Achievements',
    label: 'Big win',
    about: '9 wins, 99 guesses, a 6-day streak to yesterday, and every country on today’s continent but today’s. Win today’s (normal) puzzle for several popups in a row.',
    setup: (s, c) => {
      reset(s);
      const solved = [
        ...CONTINENT_COUNTRIES[c.continent].filter((k) => k !== c.answer),
        ...CONTINENTS.filter((x) => x !== c.continent).map((x) => CONTINENT_COUNTRIES[x][0]),
      ];
      put(s, K.stats, statsWith({ played: 9, wins: 9, currentStreak: 6, maxStreak: 6, lastCompleted: c.yesterday, lastWon: c.yesterday, distribution: { 3: 4, 5: 5 } }));
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 9, guesses: 99, solved }, 6, c.today));
    },
  },
  {
    id: 'ach-hard-first',
    group: 'Achievements',
    label: 'First hard mode win',
    about: 'Hard mode on, no hard wins yet. Win today’s hard puzzle for “Hard mode win”.',
    setup: (s, c) => {
      reset(s, { settings: { hardMode: true } });
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 3, guesses: 20 }, 0, c.today));
    },
  },
  {
    id: 'ach-veteran',
    group: 'Achievements',
    label: 'Veteran',
    about: '120 wins, 1,500 guesses, best streak 34, all of South America and Oceania: the list with tiers earned.',
    setup: (s, c) => {
      reset(s);
      const solved = [...CONTINENT_COUNTRIES['South America'], ...CONTINENT_COUNTRIES.Oceania,
        ...CONTINENTS.map((x) => CONTINENT_COUNTRIES[x][1])];
      put(s, K.stats, statsWith({ played: 140, wins: 120, maxStreak: 34, lastCompleted: c.yesterday, distribution: { 1: 12, 2: 20, 3: 30, 4: 30, 5: 20, 6: 8 } }));
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 120, guesses: 1500, oneGuess: 12, hardWins: 3, solved }, 34, c.today));
    },
  },
  {
    id: 'ach-migrate',
    group: 'Achievements',
    label: 'Existing player after the update',
    about: 'Stats from before achievements (25 wins, best streak 8), no achievement data: counts start from the stats and earned ones unlock without popups.',
    setup: (s, c) => {
      reset(s);
      put(s, K.stats, statsWith({ played: 30, wins: 25, currentStreak: 2, maxStreak: 8, lastCompleted: c.yesterday, lastWon: c.yesterday, distribution: { 2: 5, 4: 10, 6: 10 } }));
    },
  },

  // Pages
  { id: 'page-biomes', group: 'Biome pages', label: 'Biomes index', about: 'All biomes as cards with photo, chart color and share of land. Linked from the footer. Scroll down and open a biome: its page starts at the top, and Back returns to the same spot.', setup: (s) => { reset(s); return '/biomes'; } },
  { id: 'biome-photo-sizes', group: 'Biome pages', label: 'Photo sizes on the index', about: 'The 15 card photos come from the image server. A phone loads the 960 px files (1.8 MB in all, was 5.3 MB with the 1600 px ones); a plain desktop screen loads the 640 px ones. They should look sharp.', setup: (s) => { reset(s); return '/biomes'; } },
  { id: 'biome-tundra', group: 'Biome pages', label: 'Tundra', about: 'Desktop (1100px+): vertical ad in a sticky rail on the right; bottom ad under the article. Phone: bottom ad only.', setup: (s) => { reset(s); return '/biomes/tundra'; } },
  { id: 'biome-photo-hd', group: 'Biome pages', label: 'High-resolution photo', about: 'Temperate grasslands: the photo is sharp on the page, from the smallest file that is sharp there (960 px on a plain desktop screen, 1280 or 1600 px on high-density ones).', setup: (s) => { reset(s); return '/biomes/temperate-grassland'; } },
  { id: 'biome-rainforest', group: 'Biome pages', label: 'Tropical rainforests', about: 'Long full name shortened; the full name is noted under the title.', setup: (s) => { reset(s); return '/biomes/tropical-moist'; } },
  { id: 'biome-desert', group: 'Biome pages', label: 'Deserts', about: 'Guide text, facts and tip.', setup: (s) => { reset(s); return '/biomes/desert'; } },
  { id: 'biome-mediterranean', group: 'Biome pages', label: 'Mediterranean woodlands', about: 'The “Spotting it in the puzzle” box sits in the article, above the bottom ad (it used to float over the ad).', setup: (s) => { reset(s); return '/biomes/mediterranean'; } },
  { id: 'biome-mangroves', group: 'Biome pages', label: 'Mangroves', about: 'A biome that is never the largest slice: “Main biome in 0 countries”.', setup: (s) => { reset(s); return '/biomes/mangroves'; } },
  { id: 'biome-rock-ice', group: 'Biome pages', label: 'Rock and ice', about: 'The 15th page: glaciers and bare rock (data key N/A).', setup: (s) => { reset(s); return '/biomes/rock-ice'; } },
  {
    id: 'won-biome-link',
    group: 'Biome pages',
    label: 'Result link: chip',
    about: 'Won game: a pill under the map, “Main biome: <short name> →”, linking to the biome page. Default.',
    setup: (s, c) => {
      reset(s);
      put(s, K.game, game(c.today, c.answer, [...c.wrong.slice(0, 3), c.answer], 'won'));
      put(s, K.stats, statsWith({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1, lastCompleted: c.today, lastWon: c.today, distribution: { 4: 1 } }));
      put(s, K.achievements, withUnlocked({ ...emptyProgress(), wins: 1, guesses: 4, solved: [c.answer], seen: { [`live:${c.today}`]: 1 } }, 1, c.today));
      return '/biomedle';
    },
  },
  { id: 'page-how-to-play', group: 'Pages', label: 'How to play', about: 'Hints: everything about Biome match, its greens included, comes before Size.', setup: (s) => { reset(s); return '/how-to-play'; } },
  { id: 'page-about', group: 'Pages', label: 'About', about: 'Data credits: RESOLVE and ESA WorldCover with their CC BY 4.0 licenses, and the note on corrections.', setup: (s) => { reset(s); return '/about'; } },
  { id: 'page-privacy', group: 'Pages', label: 'Privacy', about: 'Includes Google’s required sentence on third-party ad cookies and prior visits (Advertising section).', setup: (s) => { reset(s); return '/privacy'; } },
  { id: 'page-contact', group: 'Pages', label: 'Contact', about: '', setup: (s) => { reset(s); return '/contact'; } },
];

/** Apply a scenario and return the path to open. */
export function runScenario(id, storage, ctx = reviewContext()) {
  const sc = SCENARIOS.find((x) => x.id === id);
  if (!sc) return null;
  return sc.setup(storage, ctx) || sc.path || '/biomedle';
}
