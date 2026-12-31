import React from 'react';
import { Link } from 'react-router-dom';

const SiteLinks = () => (
  <nav className="site-links" aria-label="Site information">
    <Link to="/how-to-play">How to play</Link>
    <Link to="/biomes">Biomes</Link>
    <Link to="/about">About</Link>
    <Link to="/privacy">Privacy</Link>
    <Link to="/contact">Contact</Link>
  </nav>
);

export default SiteLinks;
