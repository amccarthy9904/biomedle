import React from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Game from './components/biomedle/Game';
import Archive from './components/biomedle/Archive';
import Titled from './components/pages/Titled';
import { DEFAULT_TITLE } from './components/pages/usePageTitle';
import HowToPlay from './components/pages/HowToPlay';
import About from './components/pages/About';
import Privacy from './components/pages/Privacy';
import Contact from './components/pages/Contact';
import LegacyRedirect from './components/pages/LegacyRedirect';

const page = (title, el) => <Titled title={title}>{el}</Titled>;

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Navigate to="/biomedle" replace />} />
      <Route path="/how-to-play" element={page('How to play | Biomedle', <HowToPlay />)} />
      <Route path="/about" element={page('About | Biomedle', <About />)} />
      <Route path="/privacy" element={page('Privacy policy | Biomedle', <Privacy />)} />
      <Route path="/contact" element={page('Contact | Biomedle', <Contact />)} />
      <Route path="/biomedle" element={page(DEFAULT_TITLE, <Game />)} />
      <Route path="/biomedle/archive" element={page('Archive | Biomedle', <Archive />)} />
      <Route path="/game" element={<LegacyRedirect to="/biomedle" />} />
      <Route path="/game/archive" element={<LegacyRedirect to="/biomedle/archive" />} />
      <Route path="/gamestart" element={<LegacyRedirect to="/biomedle" />} />
      <Route path="*" element={<Navigate to="/biomedle" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
