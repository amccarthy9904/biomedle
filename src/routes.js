// Every real page of the site: its path, browser title and search/link-preview description.
// Used by App.jsx for titles and by the build-time pre-render (src/prerender.jsx) for static HTML.

export const GAME_PATH = '/biomedle';
export const ARCHIVE_PATH = '/biomedle/archive';

export const GAME_DESCRIPTION =
  'A daily geography puzzle: guess the mystery country from a pie chart of its biomes. Ten guesses, a new country every day.';

export const PAGES = [
  { path: GAME_PATH, title: 'Biomedle: guess the country from its biomes', description: GAME_DESCRIPTION },
  {
    path: ARCHIVE_PATH,
    title: 'Archive | Biomedle',
    description: 'Replay any past Biomedle puzzle, or pick a random one. Archive games don’t count toward your stats.',
  },
  {
    path: '/how-to-play',
    title: 'How to play | Biomedle',
    description: 'How to play Biomedle: read the biome ring chart, use the biome-match and size hints, and name the country in ten guesses.',
  },
  {
    path: '/about',
    title: 'About | Biomedle',
    description: 'About Biomedle, a free daily geography puzzle about the natural world, and where its biome data comes from.',
  },
  {
    path: '/privacy',
    title: 'Privacy policy | Biomedle',
    description: 'What Biomedle stores on your device, what third parties may collect, and your choices.',
  },
  { path: '/contact', title: 'Contact | Biomedle', description: 'Report a bug or a data error, or send a suggestion for Biomedle.' },
];

export const pageFor = (path) => PAGES.find((p) => p.path === path);
