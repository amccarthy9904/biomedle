import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Game from './Game';
import { answerForDate, todayKey, saveGame } from '../../game/logic';
import { ANSWER_POOL } from '../../game/answerPool';

// A phone whose browser could share files: the share must still be the text alone.
test('sharing on a phone sends only the text', async () => {
  const today = todayKey();
  const answer = answerForDate(today, ANSWER_POOL);
  localStorage.setItem('biomedle:v2:seenHelp', '1');
  saveGame(localStorage, { date: today, answer, guesses: [answer], status: 'won' });
  const share = vi.fn().mockResolvedValue();
  Object.assign(navigator, { share, canShare: () => true });
  window.matchMedia = (q) => ({ matches: q === '(pointer: coarse)', addEventListener() {}, removeEventListener() {} });

  render(<MemoryRouter initialEntries={['/biomedle']}><Game /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: 'Share result' }));

  await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
  const sent = share.mock.calls[0][0];
  expect(Object.keys(sent)).toEqual(['text']);
  expect(sent.text).toMatch(/^Biomedle #\d+ 1\/10\n█\nhttps:\/\/www\.9904\.io\/biomedle$/);
});
