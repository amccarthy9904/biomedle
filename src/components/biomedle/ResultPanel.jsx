import React, { useEffect, useState } from 'react';
import { msUntilNextPuzzle } from '../../game/logic';

const pad = (n) => String(n).padStart(2, '0');
const formatCountdown = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};

const Countdown = () => {
  const [ms, setMs] = useState(msUntilNextPuzzle());
  useEffect(() => {
    const t = setInterval(() => setMs(msUntilNextPuzzle()), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="countdown">{formatCountdown(ms)}</span>;
};

const ResultPanel = ({ status, answerName, guessCount, limit, image, imageError, onShare, onStats }) => {
  const [copied, setCopied] = useState('');
  const won = status === 'won';

  const share = async () => {
    const result = await onShare();
    setCopied(result);
    setTimeout(() => setCopied(''), 2500);
  };

  return (
    <section className={`result ${won ? 'result--won' : 'result--lost'}`} aria-live="polite">
      <div className="result__text">
        <p className="result__kicker">{won ? `Solved in ${guessCount}/${limit}` : 'Out of guesses'}</p>
        <h2 className="result__answer">{answerName}</h2>
      </div>
      <figure className="result__map">
        {image ? (
          <img src={image} alt={`Biome map of ${answerName}`} />
        ) : (
          <div className="result__map-placeholder">{imageError ? 'Map unavailable right now' : 'Loading map…'}</div>
        )}
        <figcaption>Biome map of {answerName}</figcaption>
      </figure>
      <div className="result__actions">
        <button type="button" className="btn btn--primary" onClick={share}>
          {copied || 'Share result'}
        </button>
        <button type="button" className="btn" onClick={onStats}>
          Statistics
        </button>
      </div>
      <p className="result__next">
        Next country in <Countdown />
      </p>
    </section>
  );
};

export default ResultPanel;
