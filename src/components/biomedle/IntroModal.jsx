import React from 'react';
import Modal from './Modal';
import { GUESS_LIMIT } from '../../game/logic';

// Shown once, on a first visit. The ? button opens the full HelpModal instead.
const IntroModal = ({ onClose }) => (
  <Modal title="How to play" onClose={onClose} className="modal--intro">
    <p>Guess the country from its biomes. {GUESS_LIMIT} tries.</p>
    <ul className="help-list">
      <li>
        <span className="pill">62%</span> how close your guess is
      </li>
      <li>
        <span className="pill pill--icon">↑</span> answer is bigger
      </li>
    </ul>
    <button type="button" className="btn btn--primary" onClick={onClose}>
      Play
    </button>
  </Modal>
);

export default IntroModal;
