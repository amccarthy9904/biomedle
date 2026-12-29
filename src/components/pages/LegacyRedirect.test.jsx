import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import LegacyRedirect from './LegacyRedirect';

const Where = () => {
  const { pathname, search } = useLocation();
  return <p data-testid="where">{pathname + search}</p>;
};

const at = (url) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/game" element={<LegacyRedirect to="/biomedle" />} />
        <Route path="/game/archive" element={<LegacyRedirect to="/biomedle/archive" />} />
        <Route path="/biomedle" element={<Where />} />
        <Route path="/biomedle/archive" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  ).getByTestId('where').textContent;

test('old /game links land on /biomedle', () => {
  expect(at('/game')).toBe('/biomedle');
});

test('old archive puzzle links keep their date', () => {
  expect(at('/game?date=2026-12-01')).toBe('/biomedle?date=2026-12-01');
});

test('old archive list link lands on the new archive', () => {
  expect(at('/game/archive')).toBe('/biomedle/archive');
});
