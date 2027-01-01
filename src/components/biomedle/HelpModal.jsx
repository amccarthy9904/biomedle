import React from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import { GUESS_LIMIT } from '../../game/logic';
import { ANSWER_POOL } from '../../game/answerPool';

const HelpModal = ({ onClose }) => (
  <Modal title="How to play" onClose={onClose}>
    <p>
      Guess the mystery country in {GUESS_LIMIT} tries. The ring chart shows how its land is split between{' '}
      <strong>biomes</strong>: broad natural zones such as deserts, tundra or tropical forest.
    </p>
    <ul className="help-list">
      <li>
        <span className="pill">62%</span> <strong>Biome match.</strong> How much of your guess’s biome mix overlaps
        the mystery country’s. 100% means an identical mix.
      </li>
      <li>
        <span className="pill pill--icon">↑</span> <strong>Size.</strong> The mystery country is bigger (↑), smaller
        (↓) or about the same size (≈) as your guess.
      </li>
      <li>
        <span className="small muted">0%</span>
        <span className="legend-scale" aria-hidden="true" />
        <span className="small muted">100%</span> The closer the match, the brighter the green.
      </li>
    </ul>
    <p>
      Guess right and you’ll see the country’s biome map. A new country appears every day at midnight US Eastern time, the same
      for everyone. Missed one? Replay past puzzles from the <Link to="/biomedle/archive">archive</Link>; they
      don’t count toward your streak.
    </p>
    <p className="muted small">
      Any of the {ANSWER_POOL.length} countries can be the answer: the UN members plus Vatican City, Taiwan,
      Palestine and Kosovo. Territories aren’t included.
    </p>
    <p className="muted small">
      Biome data: RESOLVE Ecoregions 2017, processed with Google Earth Engine. Areas are approximate.
    </p>
  </Modal>
);

export default HelpModal;
