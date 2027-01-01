import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GameTemplate from './GameTemplate';
import { archiveDates, archiveStatuses, randomArchiveDate } from '../../game/archive';
import { todayKey, puzzleNumber } from '../../game/logic';
import { store } from '../../game/storage';
import { useSettings } from './SettingsContext';
import './Game.css';

const PAGE = 60;
const LABEL = { won: 'Won', lost: 'Lost', playing: 'In progress' };

const Archive = () => {
  const navigate = useNavigate();
  const today = todayKey();
  const dates = useMemo(() => archiveDates(today), [today]);
  const { settings } = useSettings();
  const statuses = useMemo(() => archiveStatuses(store, { hard: settings.hardMode }), [settings.hardMode]);
  const [shown, setShown] = useState(PAGE);

  const random = () => {
    const d = randomArchiveDate(today);
    if (d) navigate(`/biomedle?date=${d}`);
  };

  return (
    <GameTemplate>
      <div className="game archive">
        <section className="card">
          <div className="play__head">
            <h2>Archive</h2>
            <Link to="/biomedle" className="archive-bar__link">Back to today</Link>
          </div>
          <p className="muted small">
            Replay any past puzzle. Archive games are saved separately and never change your streak or statistics.
          </p>
          <p>
            <button type="button" className="btn btn--primary" onClick={random} disabled={!dates.length}>
              Random past puzzle
            </button>
          </p>
          {dates.length === 0 && <p className="muted">No past puzzles yet. Come back tomorrow.</p>}
          <ul className="archive-list">
            {dates.slice(0, shown).map((d) => (
              <li key={d}>
                <Link to={`/biomedle?date=${d}`} className="archive-row">
                  <span>#{puzzleNumber(d)}</span>
                  <span className="muted">{d}</span>
                  <span className={`archive-status archive-status--${statuses[d] || 'new'}`}>
                    {LABEL[statuses[d]] || ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {shown < dates.length && (
            <button type="button" className="btn" onClick={() => setShown((n) => n + PAGE)}>
              Show more
            </button>
          )}
        </section>
      </div>
    </GameTemplate>
  );
};

export default Archive;
