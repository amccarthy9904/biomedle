import React from 'react';
import { Link } from 'react-router-dom';
import SiteLinks from '../pages/SiteLinks';
import BrandMark from './BrandMark';
import SettingsModal from './SettingsModal';
import { useSettings } from './SettingsContext';
import { GAME_PATH } from '../../routes';

// Symmetric 8-tooth gear centered on (12, 12): teeth r 7.5–10, hole r 3.1.
const GearIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M10.31 4.69L10.52 2.11A10 10 0 0 1 13.48 2.11L13.69 4.69A7.5 7.5 0 0 1 15.97 5.64L17.95 3.96A10 10 0 0 1 20.04 6.05L18.36 8.03A7.5 7.5 0 0 1 19.31 10.31L21.89 10.52A10 10 0 0 1 21.89 13.48L19.31 13.69A7.5 7.5 0 0 1 18.36 15.97L20.04 17.95A10 10 0 0 1 17.95 20.04L15.97 18.36A7.5 7.5 0 0 1 13.69 19.31L13.48 21.89A10 10 0 0 1 10.52 21.89L10.31 19.31A7.5 7.5 0 0 1 8.03 18.36L6.05 20.04A10 10 0 0 1 3.96 17.95L5.64 15.97A7.5 7.5 0 0 1 4.69 13.69L2.11 13.48A10 10 0 0 1 2.11 10.52L4.69 10.31A7.5 7.5 0 0 1 5.64 8.03L3.96 6.05A10 10 0 0 1 6.05 3.96L8.03 5.64A7.5 7.5 0 0 1 10.31 4.69ZM15.1 12A3.1 3.1 0 1 0 8.9 12A3.1 3.1 0 1 0 15.1 12Z"
    />
  </svg>
);

// Every page gets the header; the settings gear works everywhere, help and stats only in the game.
const GameTemplate = ({ children, onHelp, onStats }) => {
  const { panelOpen: settingsOpen, setPanelOpen: setSettingsOpen } = useSettings();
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
