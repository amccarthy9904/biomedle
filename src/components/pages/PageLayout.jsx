import React from 'react';
import { Link } from 'react-router-dom';
import GameTemplate from '../biomedle/GameTemplate';
import '../biomedle/Game.css';
import './Pages.css';

const PageLayout = ({ title, children }) => (
  <GameTemplate>
    <article className="page card">
      <p className="small">
        <Link to="/biomedle">← Back to today’s puzzle</Link>
      </p>
      <h2 style={{ marginTop: 0, fontSize: '1.5rem' }}>{title}</h2>
      {children}
    </article>
  </GameTemplate>
);

export default PageLayout;
