import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLinks from '../pages/SiteLinks';
import BrandMark from './BrandMark';
import SettingsModal from './SettingsModal';
import { GAME_PATH } from '../../routes';

const GearIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5L19.4 13zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"
    />
  </svg>
);

// Every page gets the header; the settings gear works everywhere, help and stats only in the game.
const GameTemplate = ({ children, onHelp, onStats }) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <div className="bm">
      <header className="bm-header">
        <div className="bm-header__side">
          {onHelp && (
            <button type="button" className="icon-btn" onClick={onHelp} aria-label="How to play">
              ?
            </button>
          )}
        </div>
        <h1 className="bm-title">
          <Link to={GAME_PATH} className="bm-title__link" aria-label="Biomedle: today’s puzzle">
            <BrandMark className="bm-title__mark" />
            <span className="bm-title__word">
              Biome<span>dle</span>
            </span>
          </Link>
        </h1>
        <div className="bm-header__side bm-header__side--right">
          {onStats && (
            <button type="button" className="icon-btn" onClick={onStats} aria-label="Statistics">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="currentColor" d="M4 20V10h3v10H4zm6.5 0V4h3v16h-3zM17 20v-7h3v7h-3z" />
              </svg>
            </button>
          )}
          <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label="Settings">
            <GearIcon />
          </button>
        </div>
      </header>
      <main className="bm-main">{children}</main>
      <footer className="bm-footer">
        <SiteLinks />
        <p>A new country every day · arm · {new Date().getFullYear()}</p>
      </footer>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
};

export default GameTemplate;
