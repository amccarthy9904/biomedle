// Build-time pre-render (run by scripts/prerender.mjs after `vite build`).
// Gives crawlers and link previews real HTML for each page. In the browser, createRoot in
// index.jsx replaces this markup with the live app, so it only shows until the JS loads.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Link, Routes, Route } from 'react-router-dom';
import GameTemplate from './components/biomedle/GameTemplate';
import HowToPlay from './components/pages/HowToPlay';
import About from './components/pages/About';
import Privacy from './components/pages/Privacy';
import Contact from './components/pages/Contact';
import BiomesIndex from './components/pages/BiomesIndex';
import BiomePage from './components/pages/BiomePage';
import NotFound, { NOT_FOUND_TITLE } from './components/pages/NotFound';
import { GUESS_LIMIT } from './game/logic';
import { ARCHIVE_PATH, GAME_PATH, PAGES } from './routes';

// The live puzzle depends on the visitor's date, so the game and archive pages get a short
// static introduction instead of a build-day puzzle (which would be stale and could spoil it).
const Intro = ({ archive }) => (
  <GameTemplate>
    <article className="page card">
      <h2 style={{ marginTop: 0, fontSize: '1.5rem' }}>
        {archive ? 'Biomedle archive: replay past puzzles' : 'Guess the country from its biomes'}
      </h2>
      <p>
        Biomedle is a free daily geography puzzle. Each day there is one mystery country, shown as a ring chart of its
        biomes (deserts, grasslands, tropical forests, tundra and more) and its total area. You have {GUESS_LIMIT}{' '}
        guesses. After each guess you see how closely its biome mix matches, and whether the mystery country is bigger
        or smaller.
      </p>
      <p>
        {archive
          ? 'Missed a day? Replay any past puzzle, or pick a random one. Archive games don’t count toward your stats or streak.'
          : 'Everyone gets the same country, and a new puzzle starts at midnight US Eastern time. Share your result without spoiling the answer, and keep your streak going.'}
      </p>
      <p className="small">
        <Link to="/how-to-play">How to play</Link> · <Link to={archive ? GAME_PATH : ARCHIVE_PATH}>{archive ? 'Today’s puzzle' : 'Previous puzzles'}</Link> · <Link to="/about">About</Link>
      </p>
      <noscript>
        <p>Biomedle needs JavaScript to run.</p>
      </noscript>
    </article>
  </GameTemplate>
);

const ELEMENTS = {
  [GAME_PATH]: <Intro />,
  [ARCHIVE_PATH]: <Intro archive />,
  '/how-to-play': <HowToPlay />,
  '/about': <About />,
  '/privacy': <Privacy />,
  '/contact': <Contact />,
  '/biomes': <BiomesIndex />,
};

/** [{ path, title, description, html }] for every page in routes.js. */
export function renderPages() {
  return PAGES.map((page) => {
    const element = ELEMENTS[page.path] || (page.biome ? <Routes><Route path="/biomes/:slug" element={<BiomePage />} /></Routes> : null);
    if (!element) throw new Error(`No pre-render element for ${page.path}`);
    const html = renderToStaticMarkup(<StaticRouter location={page.path}>{element}</StaticRouter>);
    return { ...page, html };
  });
}

/** build/404.html, for addresses that aren't pages. Not in routes.js, so it stays out of the sitemap. */
export function renderNotFound() {
  const html = renderToStaticMarkup(<StaticRouter location="/404"><NotFound /></StaticRouter>);
  return { path: '/404', title: NOT_FOUND_TITLE, description: 'There is no page at this address.', html };
}
