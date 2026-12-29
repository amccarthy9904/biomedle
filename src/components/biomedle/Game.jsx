import React, { useCallback, useEffect, useMemo, useState } from 'react';
import GameTemplate from './GameTemplate';
import BiomeChart from './BiomeChart';
import GuessInput from './GuessInput';
import GuessList from './GuessList';
import ResultPanel from './ResultPanel';
import HelpModal from './HelpModal';
import StatsModal from './StatsModal';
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
import './Game.css';

const SEEN_HELP_KEY = 'biomedle:v2:seenHelp';

const Game = () => {
  const [today, setToday] = useState(() => dateKey());
  const answerKey = useMemo(() => answerForDate(today, ANSWER_POOL), [today]);
  const answerName = COUNTRY_BY_KEY.get(answerKey)?.name || answerKey;

  const [game, setGame] = useState(() => loadGame(localStorage, today, answerKey));
  const [stats, setStats] = useState(() => loadStats(localStorage));
  const [answer, setAnswer] = useState(null); // country data for today's answer
  const [loadError, setLoadError] = useState(false);
  const [guessData, setGuessData] = useState({}); // key -> data | 'error'
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [modal, setModal] = useState(() => (localStorage.getItem(SEEN_HELP_KEY) ? null : 'help'));

  // Roll over to the new puzzle at UTC midnight if the tab stays open.
  useEffect(() => {
    const t = setInterval(() => {
      const now = dateKey();
      if (now !== today) {
        setToday(now);
        setGame(loadGame(localStorage, now, answerForDate(now, ANSWER_POOL)));
        setAnswer(null);
        setGuessData({});
        setImage(null);
        setImageError(false);
      }
    }, 30000);
    return () => clearInterval(t);
  }, [today]);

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

  useEffect(() => saveGame(localStorage, game), [game]);

  // Record finished games once, and fetch the map.
  useEffect(() => {
    if (game.status === 'playing') return;
    setStats((s) => {
      const next = recordResult(s, game);
      if (next !== s) saveStats(localStorage, next);
      return next;
    });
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
  };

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

  const onShare = async () => {
    const text = shareText({ date: today, status: game.status, rows });
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text });
        return 'Shared!';
      }
      await navigator.clipboard.writeText(text);
      return 'Copied to clipboard';
    } catch {
      return 'Could not copy';
    }
  };

  const closeModal = useCallback(() => {
    localStorage.setItem(SEEN_HELP_KEY, '1');
    setModal(null);
  }, []);

  const done = game.status !== 'playing';
  const remaining = GUESS_LIMIT - game.guesses.length;

  return (
    <GameTemplate onHelp={() => setModal('help')} onStats={() => setModal('stats')}>
      <div className="game">
        <section className="mystery card">
          <div className="mystery__head">
            <span className="mystery__label">Puzzle #{puzzleNumber(today)}</span>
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
              imageError={imageError}
              onShare={onShare}
              onStats={() => setModal('stats')}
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
          <GuessList rows={rows} limit={GUESS_LIMIT} />
        </section>
      </div>

      {modal === 'help' && <HelpModal onClose={closeModal} />}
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
