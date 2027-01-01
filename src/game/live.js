// The saved daily game across midnight and across tabs: pure, no React. There is one saved daily game per mode,
// and every open tab follows it.
import { ANSWER_POOL } from './answerPool';
import { answerFor, loadGame, newerGame, previousDay, savedLiveGame } from './logic';
import { saveArchiveGame } from './archive';

const isRealGame = (g, hard) => g.answer === answerFor(g.date, ANSWER_POOL, hard);

/** A game with guesses carries over midnight for one day, so the new puzzle doesn't wipe it. */
export function carriesOver(game, today) {
  return game.status === 'playing' && game.guesses.length > 0 && game.date === previousDay(today);
}

/** Today's game. An unfinished earlier game (`current`) moves to the archive rather than being lost. */
export function startToday(storage, current, today, mode = {}) {
  if (current && current.status === 'playing' && current.guesses.length && current.date < today
      && isRealGame(current, mode.hard)) saveArchiveGame(storage, current, mode);
  return loadGame(storage, today, answerFor(today, ANSWER_POOL, mode.hard), mode);
}

/** The game to show when the page opens: yesterday's if it was left part way, otherwise today's. */
export function loadLiveGame(storage, today, mode = {}) {
  const saved = savedLiveGame(storage, mode);
  if (saved && carriesOver(saved, today) && isRealGame(saved, mode.hard)) return saved;
  return startToday(storage, saved, today, mode);
}

/** `game`, or the saved one if another tab has got further with it or moved on to a later puzzle. */
export function latestLiveGame(storage, game, today, mode = {}) {
  const saved = savedLiveGame(storage, mode);
  if (saved && saved.date > game.date && saved.date <= today && isRealGame(saved, mode.hard)) return saved;
  return newerGame(game, saved);
}
