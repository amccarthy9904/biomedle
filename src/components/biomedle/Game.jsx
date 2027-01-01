import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import GameTemplate from './GameTemplate';
import BiomeChart from './BiomeChart';
import GuessInput from './GuessInput';
import GuessList from './GuessList';
import ResultPanel from './ResultPanel';
import HelpModal from './HelpModal';
import IntroModal from './IntroModal';
import StatsModal from './StatsModal';
import SandOverlay from './SandOverlay';
import AchievementToast from './AchievementToast';
import { useSettings } from './SettingsContext';
import AdSlot from '../../ads/AdSlot';
import { COUNTRY_BY_KEY } from '../../game/countries';
import { ANSWER_POOL } from '../../game/answerPool';
import { fetchCountryData, fetchCountryImage } from '../../game/api';
import { formatArea } from '../../game/biomes';
import { checkForUpdate } from '../../update';
import {
  answerFor,
  applyGuess,
  areaHint,
  displayStreak,
  limitFor,
  loadStats,
  newerGame,
  puzzleNumber,
  recordResult,
  saveGame,
  savedLiveGame,
  saveStats,
  shareText,
  similarity,
  todayKey,
} from '../../game/logic';
import {
  archiveGames,
  loadArchiveGame,
  randomArchiveDate,
  resolvePuzzleParam,
  saveArchiveGame,
} from '../../game/archive';
import { carriesOver, latestLiveGame, loadLiveGame, startToday } from '../../game/live';
import { store } from '../../game/storage';
import { prefersReducedMotion } from '../../game/sand';
import { loadProgress, migrateProgress, recordGame, saveProgress, unlockNew } from '../../game/achievements';
import './Game.css';

const SEEN_HELP_KEY = 'biomedle:v2:seenHelp';

// Achievement progress, started from existing stats and archive games the first time. Hard mode is new, so
// only normal-mode history needs carrying over.
const initialProgress = () => {
  const saved = loadProgress(store);
  if (saved) return saved;
  const p = migrateProgress({
    stats: loadStats(store),
    archiveGames: archiveGames(store),
    liveGame: savedLiveGame(store),
    today: todayKey(),
  });
  saveProgress(store, p);
  return p;
};

// /biomedle plays today's live puzzle; /biomedle?date=YYYY-MM-DD plays a past puzzle (archive).
// The Hard mode setting picks which set: normal and hard puzzles have different countries and separate saves.
const Game = () => {
  const [params] = useSearchParams();
  const { settings } = useSettings();
  const hard = settings.hardMode;
  const param = params.get('date');
  const { date, archive, message } = resolvePuzzleParam(param, todayKey());
  return (
    <Puzzle
      key={`${hard ? 'hard' : 'normal'}:${archive ? date : 'live'}`}
      archiveDate={archive ? date : null}
      notice={message}
      hard={hard}
    />
  );
};

const Puzzle = ({ archiveDate, notice, hard }) => {
  const [today, setToday] = useState(() => todayKey());
  const isArchive = Boolean(archiveDate);
  const mode = useMemo(() => ({ hard }), [hard]);
  const [game, setGame] = useState(() => (isArchive
    ? loadArchiveGame(store, archiveDate, answerFor(archiveDate, ANSWER_POOL, hard), mode)
    : loadLiveGame(store, today, mode)));
  const puzzleDate = game.date;
  const carried = !isArchive && puzzleDate !== today; // yesterday's puzzle, still being played after midnight
  const limit = limitFor(hard);
  const answerKey = useMemo(() => answerFor(puzzleDate, ANSWER_POOL, hard), [puzzleDate, hard]);
  const answerName = COUNTRY_BY_KEY.get(answerKey)?.name || answerKey;

  const [stats, setStats] = useState(() => loadStats(store, mode));
  const [progress, setProgress] = useState(initialProgress);
  const [toasts, setToasts] = useState([]); // achievement ids waiting to pop up
  const [answer, setAnswer] = useState(null); // country data for today's answer
  const [loadError, setLoadError] = useState(false);
  const [guessData, setGuessData] = useState({}); // key -> data | 'error'
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [modal, setModal] = useState(() => (store.getItem(SEEN_HELP_KEY) ? null : 'intro'));
  const { settings } = useSettings(); // also re-renders the game when the palette changes
  const [sandKey, setSandKey] = useState(null); // guess whose sand animation is playing
  const [newestKey, setNewestKey] = useState(null); // guess made this visit whose score stays highlighted

  // Show a game; if it is a different day's puzzle, drop everything loaded for the old one.
  const openGame = useCallback((next) => {
    setToday(todayKey());
    setGame(next);
    if (next.date === puzzleDate) return;
    setAnswer(null);
    setGuessData({});
    setImage(null);
    setImageError(false);
    setSandKey(null);
    setNewestKey(null);
  }, [puzzleDate]);

  // The game as last saved by any tab: another one may have guessed, finished or moved on to today's puzzle.
  const latest = useCallback(() => (isArchive
    ? newerGame(game, loadArchiveGame(store, game.date, game.answer, mode))
    : latestLiveGame(store, game, todayKey(), mode)), [game, isArchive, mode]);

  const playToday = useCallback(() => openGame(startToday(store, latest(), todayKey(), mode)), [openGame, latest, mode]);

  // Roll over to the new puzzle at midnight Eastern if the tab stays open (live puzzle only). A game with guesses
  // stays until it is finished or the player skips it.
  const rollover = useCallback(() => {
    const now = todayKey();
    if (now === today) return;
    const current = latest();
    if (carriesOver(current, now)) openGame(current);
    else playToday();
    checkForUpdate(); // a tab open since an earlier day may be running an old version
  }, [today, latest, openGame, playToday]);

  // Follow changes made in other tabs. Background tabs can miss the event, so also look on return.
  useEffect(() => {
    const sync = () => {
      setStats(loadStats(store, mode));
      setProgress((p) => loadProgress(store) || p);
      const next = latest();
      if (next !== game) openGame(next);
    };
    const onStorage = (e) => { if (e.key?.startsWith('biomedle:')) sync(); };
    const onVisible = () => { if (document.visibilityState === 'visible') sync(); };
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [game, latest, mode, openGame]);

  useEffect(() => {
    if (isArchive) return undefined;
    const t = setInterval(rollover, 30000);
    return () => clearInterval(t);
  }, [isArchive, rollover]);

  const loadAnswer = useCallback(() => {
    setLoadError(false);
    fetchCountryData(answerKey)
      .then(setAnswer)
      .catch(() => setLoadError(true));
  }, [answerKey]);

  useEffect(loadAnswer, [loadAnswer]);

  // Load chart data for guesses restored from storage.
  useEffect(() => {
    game.guesses.forEach((key) => {
      if (guessData[key]) return;
      fetchCountryData(key)
        .then((d) => setGuessData((g) => ({ ...g, [key]: d })))
        .catch(() => setGuessData((g) => ({ ...g, [key]: 'error' })));
    });
  }, [game.guesses]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isArchive) saveArchiveGame(store, game, mode);
    else saveGame(store, game, mode);
  }, [game, isArchive, mode]);

  // Record finished games once (stats, then achievements), and fetch the map.
  useEffect(() => {
    if (game.status === 'playing') return undefined;
    // Start from what is saved, not from this tab's copy: another tab may have recorded games since.
    // Archive plays never touch stats or streaks, but they do count toward achievements.
    let s = loadStats(store, mode);
    if (!isArchive) {
      const next = recordResult(s, game);
      if (next !== s) saveStats(store, next, mode);
      s = next;
      setStats(s);
    }
    const savedProgress = loadProgress(store) || progress;
    const counted = recordGame(savedProgress, game, { archive: isArchive });
    // Streak achievements go by the best streak in either mode.
    const otherBest = loadStats(store, { hard: !hard }).maxStreak;
    const { progress: unlocked, fresh } = unlockNew(counted, Math.max(s.maxStreak, otherBest), todayKey());
    if (unlocked !== savedProgress) saveProgress(store, unlocked);
    setProgress(unlocked);
    if (fresh.length) setToasts((t) => [...t, ...fresh.filter((id) => !t.includes(id))]);
    if (image) return undefined;
    let live = true; // false once the puzzle changes, so a late map can't land on the next one
    fetchCountryImage(answerKey)
      .then((url) => { if (live) setImage(url); })
      .catch(async () => {
        // An old version may be asking for a file that has moved: reload if there is a newer one.
        if (live && !(await checkForUpdate()) && live) setImageError(true);
      });
    return () => { live = false; };
  }, [game, answerKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const onGuess = async (key) => {
    if (game.status !== 'playing' || busy) return;
    const current = latest();
    if (current !== game) openGame(current);
    if (current.date !== game.date || current.status !== 'playing') return;
    setBusy(true);
    try {
      const d = await fetchCountryData(key);
      setGuessData((g) => ({ ...g, [key]: d }));
    } catch {
      setGuessData((g) => ({ ...g, [key]: 'error' }));
    } finally {
      setBusy(false);
    }
    setGame((g) => (g.date === puzzleDate ? applyGuess(g, key, answerKey, limit) : g));
    setNewestKey(key);
    // Show how the score is worked out, unless the guess wins (the result takes over), the player
    // turned on quick mode, or motion is off.
    if (key !== answerKey && !settings.quickMode && !prefersReducedMotion()) setSandKey(key);
  };
  const closeSand = useCallback(() => setSandKey(null), []);

  const rows = game.guesses.map((key) => {
    const d = guessData[key];
    const data = d && d !== 'error' ? d : null;
    return {
      key,
      name: COUNTRY_BY_KEY.get(key)?.name || key,
      correct: key === answerKey,
      pending: !d,
      data,
      score: data && answer ? similarity(data.biomes, answer.biomes) : 0,
      area: data && answer && !hard ? areaHint(data.areaKm2, answer.areaKm2) : null,
    };
  });

  const sandRow = sandKey && answer ? rows.find((r) => r.key === sandKey && r.data) : null;

  const shareOpts = {
    date: puzzleDate,
    status: game.status,
    rows,
    limit,
    archive: isArchive,
    hard,
  };
  const onShare = async () => {
    const text = shareText({
      ...shareOpts,
      ...(isArchive || carried ? { url: `https://www.9904.io/biomedle?date=${puzzleDate}` } : {}),
    });
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        // Text only: with an image attached, many Android apps drop the text.
        await navigator.share({ text });
        return 'Shared!';
      }
      await navigator.clipboard.writeText(text);
      return 'Copied to clipboard';
    } catch (e) {
      if (e && e.name === 'AbortError') return '';
      return 'Could not copy';
    }
  };

  const closeModal = useCallback(() => {
    store.setItem(SEEN_HELP_KEY, '1');
    setModal(null);
  }, []);

  const done = game.status !== 'playing';
  const navigate = useNavigate();
  const randomPast = () => {
    const d = randomArchiveDate(todayKey(), Math.random, archiveDate);
    if (d) navigate(`/biomedle?date=${d}`);
  };
  const remaining = limit - game.guesses.length;

  return (
    <GameTemplate onHelp={() => setModal('help')} onStats={() => setModal('stats')}>
      <div className="game">
        {notice && <p className="notice" role="status">{notice}</p>}
        {isArchive && (
          <p className="archive-bar">
            <span className="pill">Archive</span> {puzzleDate} · plays here don’t count toward your streak
            <Link to="/biomedle" className="archive-bar__link">Back to today</Link>
          </p>
        )}
        {carried && !done && (
          <p className="archive-bar" data-testid="carried">
            <span className="pill">Yesterday</span> {puzzleDate} · A new puzzle is out. This one still counts if you finish it.
            <button type="button" className="linklike archive-bar__link" onClick={playToday}>Skip to today’s</button>
          </p>
        )}
        <section className="mystery card">
          <div className="mystery__head">
            <span className="mystery__label">Puzzle #{puzzleNumber(puzzleDate)}{isArchive ? ' (archive)' : ''}</span>
            {answer && !hard && <span className="mystery__area">{formatArea(answer.areaKm2)}</span>}
            {answer && hard && !isArchive && <span className="mystery__area pill pill--hard">Hard mode</span>}
          </div>
          {answer ? (
            <BiomeChart biomes={answer.biomes} centerLabel="?" />
          ) : loadError ? (
            <div className="state state--error" role="alert">
              <p>Couldn’t load today’s country. The data service may be waking up.</p>
              <button type="button" className="btn btn--primary" onClick={loadAnswer}>
                Try again
              </button>
            </div>
          ) : (
            <div className="state state--loading" aria-busy="true">
              <div className="skeleton-ring" />
              <p className="muted">Loading today’s country…</p>
            </div>
          )}
        </section>

        <section className="play">
          {done ? (
            <ResultPanel
              status={game.status}
              answerName={answerName}
              guessCount={game.guesses.length}
              limit={limit}
              hard={hard}
              image={image}
              answerBiomes={answer?.biomes}
              colorblind={settings.colorblind}
              imageError={imageError}
              onShare={onShare}
              onStats={() => setModal('stats')}
              archive={isArchive}
              carried={carried}
              onPlayToday={playToday}
              onRandomPast={randomPast}
              onNextPuzzle={rollover}
            />
          ) : (
            <div className="card">
              <div className="play__head">
                <h2>Which country is this?</h2>
                <span className="play__count" aria-live="polite">
                  {remaining} {remaining === 1 ? 'guess' : 'guesses'} left
                </span>
              </div>
              <div className="pips" aria-hidden="true">
                {Array.from({ length: limit }, (_, i) => (
                  <span key={i} className={i < game.guesses.length ? 'is-used' : ''} />
                ))}
              </div>
              <GuessInput onGuess={onGuess} guessed={game.guesses} disabled={!answer}
                busy={busy}
                waitingText={loadError ? 'Waiting for today’s country…' : 'Loading today’s country…'}
              />
            </div>
          )}
          <GuessList rows={rows} limit={limit} highlightKey={newestKey} />
          <AdSlot name="game" />
        </section>
        {!isArchive && !done && (
          <p className="archive-link"><Link to="/biomedle/archive">Previous puzzles</Link></p>
        )}
      </div>

      {sandRow && (
        <SandOverlay
          guessKey={sandRow.key}
          guessName={sandRow.name}
          guessBiomes={sandRow.data.biomes}
          answerBiomes={answer.biomes}
          guessArea={hard ? null : sandRow.data.areaKm2}
          answerArea={hard ? null : answer.areaKm2}
          score={sandRow.score}
          onClose={closeSand}
        />
      )}
      {!sandRow && toasts.length > 0 && (
        <AchievementToast key={toasts[0]} id={toasts[0]} onDone={() => setToasts((t) => t.slice(1))} />
      )}
      {modal === 'help' && <HelpModal onClose={closeModal} />}
      {modal === 'intro' && <IntroModal onClose={closeModal} limit={limit} />}
      {modal === 'stats' && (
        <StatsModal
          stats={stats}
          progress={progress}
          hard={hard}
          bestStreak={Math.max(stats.maxStreak, loadStats(store, { hard: !hard }).maxStreak)}
          streak={displayStreak(stats, today)}
          lastGuessCount={game.status === 'won' ? game.guesses.length : null}
          onClose={closeModal}
        />
      )}
    </GameTemplate>
  );
};

export default Game;
