import React from 'react';
import Modal from './Modal';
import { limitFor } from '../../game/logic';
import { achievementRows, earnedCount } from '../../game/achievements';

const AchievementList = ({ progress, maxStreak, hard }) => {
  const rows = achievementRows(progress, maxStreak, { showHard: hard });
  return (
    <>
      <h3 className="dist-title">Achievements <span className="muted">· {earnedCount(progress, maxStreak)} earned</span></h3>
      <ul className="ach-list">
        {rows.map((r) => (
          <li key={r.id} className={`ach${r.complete ? ' is-complete' : ''}${r.earned.length ? ' is-earned' : ''}`}>
            <span className="ach__icon" aria-hidden="true">{r.icon}</span>
            <div className="ach__body">
              <div className="ach__top">
                <strong className="ach__title">{r.complete ? r.earned[r.earned.length - 1] : r.title}</strong>
                <span className="ach__count">
                  {r.complete ? 'Done' : `${r.current.toLocaleString('en-US')}/${r.target.toLocaleString('en-US')}`}
                </span>
              </div>
              <p className="ach__desc">{r.desc}</p>
              {!r.complete && (
                <div
                  className="ach__bar"
                  role="progressbar"
                  aria-label={r.title}
                  aria-valuemin={0}
                  aria-valuemax={r.target}
                  aria-valuenow={r.current}
                >
                  <span style={{ width: `${(r.current / r.target) * 100}%` }} />
                </div>
              )}
              {r.earned.length > 0 && !r.complete && (
                <p className="ach__earned">Earned: {r.earned.join(' · ')}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
};

const StatsModal = ({ stats, progress, hard = false, bestStreak, streak, lastGuessCount, onClose }) => {
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  const counts = Array.from({ length: limitFor(hard) }, (_, i) => stats.distribution[i + 1] || 0);
  const max = Math.max(1, ...counts);

  return (
    <Modal title={hard ? 'Statistics · Hard mode' : 'Statistics'} onClose={onClose}>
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
      {progress && <AchievementList progress={progress} maxStreak={bestStreak ?? stats.maxStreak} hard={hard} />}
    </Modal>
  );
};

export default StatsModal;
