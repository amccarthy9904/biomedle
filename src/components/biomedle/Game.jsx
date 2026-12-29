import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { useSettings } from './SettingsContext';
import AdSlot from '../../ads/AdSlot';
import { COUNTRY_BY_KEY } from '../../game/countries';
import { ANSWER_POOL } from '../../game/answerPool';
import { fetchCountryData, fetchCountryImage } from '../../game/api';
import { formatArea } from '../../game/biomes';
import {
  GUESS_LIMIT,
  answerForDate,
  applyGuess,
  areaHint,
  dateKey,
  displayStreak,
  loadGame,
  loadStats,
  puzzleNumber,
  recordResult,
  saveGame,
  saveStats,
  shareText,
  similarity,
} from '../../game/logic';
import {
  loadArchiveGame,
  randomArchiveDate,
  resolvePuzzleParam,
  saveArchiveGame,
} from '../../game/archive';
import { makeShareImage } from '../../game/shareImage';
import { prefersReducedMotion } from '../../game/sand';
import './Game.css';

const SEEN_HELP_KEY = 'biomedle:v2:seenHelp';

// /biomedle plays today's live puzzle; /biomedle?date=YYYY-MM-DD plays a past puzzle (archive).
const Game = () => {
  const [params] = useSearchParams();
  const param = params.get('date');
  const { date, archive, message } = resolvePuzzleParam(param, dateKey());
  return <Puzzle key={archive ? date : 'live'} archiveDate={archive ? date : null} notice={message} />;
};

const Puzzle = ({ archiveDate, notice }) => {
  const [today, setToday] = useState(() => dateKey());
  const isArchive = Boolean(archiveDate);
  const puzzleDate = archiveDate || today;
  const answerKey = useMemo(() => answerForDate(puzzleDate, ANSWER_POOL), [puzzleDate]);
  const answerName = COUNTRY_BY_KEY.get(answerKey)?.name || answerKey;

  const [game, setGame] = useState(() => (isArchive
    ? loadArchiveGame(localStorage, archiveDate, answerKey)
    : loadGame(localStorage, today, answerKey)));
  const [stats, setStats] = useState(() => loadStats(localStorage));
  const [answer, setAnswer] = useState(null); // country data for today's answer
  const [loadError, setLoadError] = useState(false);
  const [guessData, setGuessData] = useState({}); // key -> data | 'error'
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [modal, setModal] = useState(() => (localStorage.getItem(SEEN_HELP_KEY) ? null : 'intro'));
  const { settings } = useSettings(); // also re-renders the game when the palette changes
  const [sandKey, setSandKey] = useState(null); // guess whose sand animation is playing
  const [newestKey, setNewestKey] = useState(null); // guess made this visit whose score stays highlighted

  // Roll over to the new puzzle at UTC midnight if the tab stays open (live puzzle only).
  const rollover = useCallback(() => {
    const now = dateKey();
    if (now === today) return;
    setToday(now);
    setGame(loadGame(localStorage, now, answerForDate(now, ANSWER_POOL)));
    setAnswer(null);
    setGuessData({});
    setImage(null);
    setImageError(false);
  }, [today]);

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
    if (isArchive) saveArchiveGame(localStorage, game);
    else saveGame(localStorage, game);
  }, [game, isArchive]);

  // Record finished games once, and fetch the map.
  useEffect(() => {
    if (game.status === 'playing') return;
    // Archive plays never touch stats or streaks.
    if (!isArchive) {
      setStats((s) => {
        const next = recordResult(s, game);
        if (next !== s) saveStats(localStorage, next);
        return next;
      });
    }
    if (!image) {
      fetchCountryImage(answerKey)
        .then(setImage)
        .catch(() => setImageError(true));
    }
  }, [game, answerKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const onGuess = async (key) => {
    if (game.status !== 'playing' || busy) return;
    setBusy(true);
    try {
      const d = await fetchCountryData(key);
      setGuessData((g) => ({ ...g, [key]: d }));
    } catch {
      setGuessData((g) => ({ ...g, [key]: 'error' }));
    } finally {
      setBusy(false);
    }
    setGame((g) => applyGuess(g, key, answerKey));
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
      area: data && answer ? areaHint(data.areaKm2, answer.areaKm2) : 'same',
    };
  });

  const sandRow = sandKey && answer ? rows.find((r) => r.key === sandKey && r.data) : null;

  const shareOpts = {
    date: puzzleDate,
    status: game.status,
    rows,
    archive: isArchive,
  };
  const shareFileName = `biomedle-${puzzleNumber(puzzleDate)}.png`;

  // Make the result image as soon as the game ends, so Share can hand it over without waiting:
  // iOS Safari refuses navigator.share after async work inside the tap.
  const shareImageRef = useRef(null);
  const shareImageKey = game.status !== 'playing' && rows.every((r) => !r.pending)
    ? `${puzzleDate}:${rows.map((r) => r.score).join(',')}` : '';
  useEffect(() => {
    shareImageRef.current = null;
    if (!shareImageKey) return undefined;
    let live = true;
    makeShareImage(shareOpts)
      .then((blob) => { if (live && blob) shareImageRef.current = new File([blob], shareFileName, { type: 'image/png' }); })
      .catch(() => {});
    return () => { live = false; };
  }, [shareImageKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const onShare = async () => {
    const text = shareText({
      ...shareOpts,
      ...(isArchive ? { url: `https://www.9904.io/biomedle?date=${puzzleDate}` } : {}),
    });
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        const file = shareImageRef.current;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ text, files: [file] });
        } else {
          await navigator.share({ text });
        }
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
    localStorage.setItem(SEEN_HELP_KEY, '1');
    setModal(null);
  }, []);

  const done = game.status !== 'playing';
  const navigate = useNavigate();
  const randomPast = () => {
    const d = randomArchiveDate(dateKey(), Math.random, archiveDate);
    if (d) navigate(`/biomedle?date=${d}`);
  };
  const remaining = GUESS_LIMIT - game.guesses.length;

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
        <section className="mystery card">
          <div className="mystery__head">
            <span className="mystery__label">Puzzle #{puzzleNumber(puzzleDate)}{isArchive ? ' (archive)' : ''}</span>
            {answer && <span className="mystery__area">{formatArea(answer.areaKm2)}</span>}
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
              limit={GUESS_LIMIT}
              image={image}
              answerBiomes={answer?.biomes}
              colorblind={settings.colorblind}
              imageError={imageError}
              onShare={onShare}
              onStats={() => setModal('stats')}
              archive={isArchive}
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
                {Array.from({ length: GUESS_LIMIT }, (_, i) => (
                  <span key={i} className={i < game.guesses.length ? 'is-used' : ''} />
                ))}
              </div>
              <GuessInput onGuess={onGuess} guessed={game.guesses} disabled={!answer}
                busy={busy}
                waitingText={loadError ? 'Waiting for today’s country…' : 'Loading today’s country…'}
              />
            </div>
          )}
          <GuessList rows={rows} limit={GUESS_LIMIT} highlightKey={newestKey} />
          {!done && <AdSlot name="game" />}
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
          score={sandRow.score}
          onClose={closeSand}
        />
      )}
      {modal === 'help' && <HelpModal onClose={closeModal} />}
      {modal === 'intro' && <IntroModal onClose={closeModal} />}
      {modal === 'stats' && (
        <StatsModal
          stats={stats}
          streak={displayStreak(stats, today)}
          lastGuessCount={game.status === 'won' ? game.guesses.length : null}
          onClose={closeModal}
        />
      )}
    </GameTemplate>
  );
};

export default Game;
