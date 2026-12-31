import React, { useEffect } from 'react';
import { achievementInfo } from '../../game/achievements';

export const TOAST_MS = 3200;

// A brief popup at the top of the screen when an achievement unlocks. It closes itself, or on tap; the game
// shows queued ones one after another. Screen readers hear it through the status role.
const AchievementToast = ({ id, onDone }) => {
  useEffect(() => {
    const t = setTimeout(onDone, TOAST_MS);
    return () => clearTimeout(t);
  }, [onDone]);
  const info = achievementInfo(id);
  if (!info) return null;
  return (
    <div className="toast-layer">
      <button type="button" className="toast" role="status" onClick={onDone} aria-label={`Achievement unlocked: ${info.title}. ${info.desc}`}>
        <span className="toast__icon" aria-hidden="true">{info.icon}</span>
        <span className="toast__text" aria-hidden="true">
          <span className="toast__kicker">Achievement unlocked</span>
          <strong className="toast__title">{info.title}</strong>
          <span className="toast__desc">{info.desc}</span>
        </span>
      </button>
    </div>
  );
};

export default AchievementToast;
