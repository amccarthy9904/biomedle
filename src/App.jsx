import React from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Game from './components/biomedle/Game';
import Archive from './components/biomedle/Archive';
import Fax from './components/fax/Fax';
import Titled from './components/pages/Titled';
import { DEFAULT_TITLE } from './components/pages/usePageTitle';
import HowToPlay from './components/pages/HowToPlay';
import About from './components/pages/About';
import Privacy from './components/pages/Privacy';
import Contact from './components/pages/Contact';

const page = (title, el) => <Titled title={title}>{el}</Titled>;

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={page(DEFAULT_TITLE, <Home />)} />
      <Route path="/fax" element={page('Fax | 9904.io', <Fax />)} />
      <Route path="/how-to-play" element={page('How to play | Biomedle', <HowToPlay />)} />
      <Route path="/about" element={page('About | Biomedle', <About />)} />
      <Route path="/privacy" element={page('Privacy policy | Biomedle', <Privacy />)} />
      <Route path="/contact" element={page('Contact | Biomedle', <Contact />)} />
      <Route path="/game" element={page(DEFAULT_TITLE, <Game />)} />
      <Route path="/game/archive" element={page('Archive | Biomedle', <Archive />)} />
      <Route path="/gamestart" element={<Navigate to="/game" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
