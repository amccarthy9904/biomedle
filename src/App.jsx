import React from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Game from './components/biomedle/Game';
import Fax from './components/fax/Fax';

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/fax" element={<Fax />} />
      <Route path="/game" element={<Game />} />
      <Route path="/gamestart" element={<Navigate to="/game" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
