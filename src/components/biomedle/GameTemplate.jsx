import React from 'react';
import SiteLinks from '../pages/SiteLinks';

const GameTemplate = ({ children, onHelp, onStats }) => (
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
        Biome<span>dle</span>
      </h1>
      <div className="bm-header__side bm-header__side--right">
        {onStats && (
          <button type="button" className="icon-btn" onClick={onStats} aria-label="Statistics">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M4 20V10h3v10H4zm6.5 0V4h3v16h-3zM17 20v-7h3v7h-3z" />
            </svg>
          </button>
        )}
      </div>
    </header>
    <main className="bm-main">{children}</main>
    <footer className="bm-footer">
      <SiteLinks />
      <p>A new country every day · Aaron McCarthy · {new Date().getFullYear()}</p>
    </footer>
  </div>
);

export default GameTemplate;
