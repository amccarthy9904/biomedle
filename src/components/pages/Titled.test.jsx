import React from 'react';
import { act, render } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Titled from './Titled';
import { canonicalUrl } from './usePageTitle';

beforeEach(() => {
  document.head.innerHTML = '';
});

const canonicals = () => [...document.head.querySelectorAll('link[rel="canonical"]')].map((l) => l.href);

test('canonicalUrl drops trailing slashes and keeps the root', () => {
  expect(canonicalUrl('/biomedle')).toBe('https://www.9904.io/biomedle');
  expect(canonicalUrl('/biomedle/archive/')).toBe('https://www.9904.io/biomedle/archive');
  expect(canonicalUrl('/')).toBe('https://www.9904.io/');
});

test('sets the title and one canonical link for the route, ignoring the query', () => {
  render(
    <MemoryRouter initialEntries={['/biomedle?date=2026-12-01']}>
      <Routes>
        <Route path="/biomedle" element={<Titled title="Game title">game</Titled>} />
      </Routes>
    </MemoryRouter>,
  );
  expect(document.title).toBe('Game title');
  expect(canonicals()).toEqual(['https://www.9904.io/biomedle']);
});

test('updates the same canonical link on navigation', () => {
  let go;
  const Nav = () => {
    go = useNavigate();
    return null;
  };
  render(
    <MemoryRouter initialEntries={['/biomedle']}>
      <Nav />
      <Routes>
        <Route path="/biomedle" element={<Titled title="Game">game</Titled>} />
        <Route path="/about" element={<Titled title="About">about</Titled>} />
      </Routes>
    </MemoryRouter>,
  );
  expect(canonicals()).toEqual(['https://www.9904.io/biomedle']);
  act(() => go('/about'));
  expect(document.title).toBe('About');
  expect(canonicals()).toEqual(['https://www.9904.io/about']);
});
