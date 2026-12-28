import React from 'react';
import Modal from './Modal';
import { GUESS_LIMIT } from '../../game/logic';

const StatsModal = ({ stats, streak, lastGuessCount, onClose }) => {
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  const counts = Array.from({ length: GUESS_LIMIT }, (_, i) => stats.distribution[i + 1] || 0);
  const max = Math.max(1, ...counts);

  return (
    <Modal title="Statistics" onClose={onClose}>
      <div className="stat-tiles">
        <div className="stat-tile">
          <strong>{stats.played}</strong>
          <span>Played</span>
        </div>
        <div className="stat-tile">
          <strong>{winPct}</strong>
          <span>Win %</span>
        </div>
        <div className="stat-tile">
          <strong>{streak}</strong>
          <span>Streak</span>
        </div>
        <div className="stat-tile">
          <strong>{stats.maxStreak}</strong>
          <span>Best streak</span>
        </div>
      </div>
      <h3 className="dist-title">Guesses needed</h3>
      {stats.wins === 0 ? (
        <p className="muted">Win a game to see your guess distribution.</p>
      ) : (
        <ol className="dist">
          {counts.map((n, i) => (
            <li key={i}>
              <span className="dist__label">{i + 1}</span>
              <span
                className={`dist__bar ${lastGuessCount === i + 1 ? 'is-latest' : ''}`}
                style={{ width: `${Math.max(8, (n / max) * 100)}%` }}
              >
                {n}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
};

export default StatsModal;
