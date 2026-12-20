import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the home page with a link to the game', () => {
  render(<App />);
  expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
});
