// Game.jsx

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import GameTemplate from './GameTemplate';
import PieChart from './PieChart';
import ScoreBoard from './ScoreBoard';
import { fetchCountryData, fetchCountryImage } from './api';
import {
  GUESS_LIMIT,
  applyGuess,
  findCountry,
  getDailyCountry,
  loadGame,
  saveGame,
  suggestCountries,
  toChartData,
} from './gameLogic';
import './Game.css';

const Game = () => {
  const answer = useMemo(() => getDailyCountry(), []);
  const [game, setGame] = useState(() => loadGame(window.localStorage));
  const [answerChart, setAnswerChart] = useState(null);
  const [answerImage, setAnswerImage] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  const [userInput, setUserInput] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    saveGame(window.localStorage, game);
  }, [game]);

  const loadAnswer = useCallback(async () => {
    setLoadError('');
    try {
      const item = await fetchCountryData(answer.dbKey);
      const chart = toChartData(item, answer.name);
      if (!chart) throw new Error('missing data');
      setAnswerChart(chart);
    } catch (e) {
      console.error('Could not load today\'s country', e);
      setLoadError('Today\'s puzzle could not be loaded. Please try again in a moment.');
    }
  }, [answer]);

  useEffect(() => {
    loadAnswer();
  }, [loadAnswer]);

  // Load the reveal image once the game is over.
  useEffect(() => {
    if (game.status === 'playing' || answerImage) return;
    fetchCountryImage(answer.dbKey)
      .then((img) => setAnswerImage(img))
      .catch((e) => console.error('Could not load the country image', e));
  }, [game.status, answer, answerImage]);

  const onGuess = async (event) => {
    if (event) event.preventDefault();
    if (busy || game.status !== 'playing') return;
    const country = findCountry(userInput);
    if (!country) {
      setMessage('Country not found. Pick a name from the list.');
      return;
    }
    if (game.guesses.some((g) => g.key === country.key)) {
      setMessage(`You already guessed ${country.name}.`);
      return;
    }

    setBusy(true);
    setMessage('');
    let chart = null;
    if (country.hasData) {
      try {
        chart = toChartData(await fetchCountryData(country.dbKey), country.name);
      } catch (e) {
        console.error('Could not load guess data', e);
        setMessage('Could not reach the game server. Your guess was not used, please try again.');
        setBusy(false);
        return;
      }
    }
    if (!chart) {
      setMessage(`We don't have biome data for ${country.name} yet, but the guess still counts.`);
    }

    setGame((current) => applyGuess(
      current,
      { key: country.key, name: country.name, area: chart ? chart.total_area : null, chart },
      answer.key,
      GUESS_LIMIT,
    ));
    setUserInput('');
    setBusy(false);
  };

  const lastGuess = game.guesses[game.guesses.length - 1];
  const finished = game.status !== 'playing';

  return (
    <GameTemplate>
      <div>
        <h2>Environmental Zones by Relative Land Area</h2>
        {loadError && (
          <div className="game-error" role="alert">
            <p>{loadError}</p>
            <button type="button" onClick={loadAnswer}>Try again</button>
          </div>
        )}
        {answerChart && (
          <div>
            <h4>Total Area : {answerChart.total_area} km<sup>2</sup></h4>
            <PieChart data={answerChart} />
          </div>
        )}
      </div>

      {finished && (
        <div className="game-result" role="status">
          {game.status === 'won'
            ? <p>You got it! Today's country is {answer.name}.</p>
            : <p>Out of guesses. Today's country was {answer.name}.</p>}
          {answerImage && (
            <img src={answerImage} alt={`Biome map of ${answer.name}`} className="image-container" />
          )}
          <p>Come back tomorrow for a new country.</p>
        </div>
      )}

      {!finished && answerChart && (
        <form onSubmit={onGuess}>
          <label htmlFor="countryInput">Country:</label>
          <input
            type="text"
            id="countryInput"
            list="countrySuggestions"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Guess a Country"
            autoComplete="off"
            disabled={busy}
          />
          <datalist id="countrySuggestions">
            {suggestCountries(userInput).map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <button type="submit" disabled={busy}>Guess</button>
        </form>
      )}

      {message && <p className="game-message" role="status">{message}</p>}

      {lastGuess && lastGuess.chart && (
        <div>
          <h4>Your last guess: {lastGuess.name}</h4>
          <PieChart data={lastGuess.chart} />
        </div>
      )}

      <div>
        <ScoreBoard scores={game.guesses} guessLimit={GUESS_LIMIT} />
      </div>
    </GameTemplate>
  );
};

export default Game;
