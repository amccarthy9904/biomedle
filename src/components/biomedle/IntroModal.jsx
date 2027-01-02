import React from 'react';
import Modal from './Modal';
import { GUESS_LIMIT } from '../../game/logic';
import { HARD_ACCENTS } from '../../game/settings';
import { biomeColor } from '../../game/biomes';
import { useSettings } from './SettingsContext';

// Shown once, on a first visit. The ? button opens the full HelpModal instead.
// A donut of all 14 biome colours draws itself round, with the number of tries in the middle.
const BIOMES = HARD_ACCENTS.map((a) => a.biome);
const R = 40;
const WIDTH = 13;
const C = 2 * Math.PI * R;
const SEG = C / BIOMES.length;

const IntroModal = ({ onClose, limit = GUESS_LIMIT }) => {
  useSettings(); // redraws the donut when the theme changes
  return (
  <Modal title="How to play" onClose={onClose} className="modal--intro intro" hideHead>
    <div className="intro__donut">
      <svg viewBox="0 0 100 100" width="132" height="132" aria-hidden="true">
        <g transform="rotate(-90 50 50)">
          {BIOMES.map((name, i) => (
            <circle
              key={name}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke={biomeColor(name)}
              strokeWidth={WIDTH}
              style={{
                strokeDasharray: `${SEG - 1.2} ${C}`,
                strokeDashoffset: -i * SEG,
                animationDelay: `${i * 0.07}s`,
              }}
            />
          ))}
          {[R - WIDTH / 2, R + WIDTH / 2].map((r) => (
            <circle key={r} className="intro__edge" cx="50" cy="50" r={r} fill="none" strokeWidth="0.8" />
          ))}
        </g>
      </svg>
      <div className="intro__count">
        <strong>{limit}</strong>
        <span>tries</span>
      </div>
    </div>
    <h2 id="modal-title">How to play</h2>
    <p className="intro__line">Guess the country from its biomes.</p>
    <button type="button" className="btn btn--primary intro__play" onClick={onClose}>
      Play
    </button>
  </Modal>
  );
};

export default IntroModal;
