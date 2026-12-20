import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Game from './Game';
import { fetchCountryData, fetchCountryImage } from './api';
import { getDailyCountry } from './gameLogic';

jest.mock('./api', () => ({
  fetchCountryData: jest.fn(),
  fetchCountryImage: jest.fn(),
}));
// Chart.js needs a real canvas; the chart itself is not under test here.
jest.mock('./PieChart', () => ({ data }) => <div data-testid="pie">{data.name}</div>);

const item = (country) => ({ country, total_area: 1e12, eco_data: { Tundra: 1 } });

beforeEach(() => {
  window.localStorage.clear();
  fetchCountryData.mockReset();
  fetchCountryImage.mockReset();
  fetchCountryImage.mockResolvedValue('data:image/png;base64,AAA');
});

test('shows an error, not fake data, when the API fails', async () => {
  fetchCountryData.mockRejectedValue(new Error('401'));
  render(<Game />);
  expect(await screen.findByRole('alert')).toHaveTextContent(/could not be loaded/i);
  expect(screen.queryByTestId('pie')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Guess' })).toBeNull();
});

test('a correct guess wins, reveals the map, and survives a reload', async () => {
  const answer = getDailyCountry();
  fetchCountryData.mockImplementation(async (key) => item(key));
  const { unmount } = render(<Game />);
  const input = await screen.findByPlaceholderText('Guess a Country');
  fireEvent.change(input, { target: { value: answer.name } });
  fireEvent.click(screen.getByRole('button', { name: 'Guess' }));
  expect(await screen.findByText(/You got it!/)).toBeInTheDocument();
  expect(await screen.findByAltText(`Biome map of ${answer.name}`)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Guess' })).toBeNull();

  unmount();
  render(<Game />);
  expect(await screen.findByText(/You got it!/)).toBeInTheDocument();
});

test('an unknown country does not use up a guess', async () => {
  fetchCountryData.mockImplementation(async (key) => item(key));
  render(<Game />);
  const input = await screen.findByPlaceholderText('Guess a Country');
  fireEvent.change(input, { target: { value: 'Atlantis' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guess' }));
  expect(await screen.findByText(/Country not found/)).toBeInTheDocument();
  expect(screen.getByText('Guesses: 0 / 10')).toBeInTheDocument();
});

test('a failed guess request does not use up a guess', async () => {
  const answer = getDailyCountry();
  fetchCountryData.mockResolvedValueOnce(item(answer.key)).mockRejectedValue(new Error('down'));
  render(<Game />);
  const input = await screen.findByPlaceholderText('Guess a Country');
  const other = answer.key === 'peru' ? 'Chile' : 'Peru';
  fireEvent.change(input, { target: { value: other } });
  fireEvent.click(screen.getByRole('button', { name: 'Guess' }));
  expect(await screen.findByText(/guess was not used/)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText('Guesses: 0 / 10')).toBeInTheDocument());
});
