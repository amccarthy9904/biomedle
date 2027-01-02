// The logo is the biome ring everywhere. Amplify runs these before each build, so a deploy with the React icon back,
// or a page without the logo, stops here and the live version stays up.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { renderNotFound, renderPages } from './prerender';
import { notFoundHtml, pageHtml } from '../scripts/prerender.mjs';

// Every image at the top of public/, by SHA-256. Changed the logo on purpose? Look at the new files, then put their
// hashes here: sha256sum public/*.{ico,svg,png}
const LOGO_FILES = {
  'apple-touch-icon.png': 'ea1123454471d8756ecbe96bb1f1499f37a0d4943f34fd0708ccce121568cd51',
  'favicon.ico': '557b0facaa4ac4870e9f7ec9a0d8e9a0619ee9fc19dff6ede33333708c9ddb14',
  'favicon.svg': '369c5113542f91558654e6a209de4efcc164190bb6818a910e69b6c5b3d1261f',
  'icon-maskable-512.png': '4971c3aaa921daf591d14a1e6570ab3cedb0b43ceca329a3290bb0b374036e8f',
  'logo192.png': '05698c042bfe90cc902b2ea8835025cc02ff117c462a9c04ce3dab6227a6ab18',
  'logo512.png': '7ac8cf5e6cad93f81245060591ab966c50a440f46bbdd2d3fbb8bb082e12cd98',
  'og-image.png': 'e9506701029dad70d8c9ed6a35e44ac8e9684bb6f49048d796237b345ae33010',
};

test('the icon files are the approved ring logo, with no others next to them', () => {
  const images = readdirSync('public').filter((f) => /\.(ico|svg|png|jpe?g|gif|webp)$/i.test(f));
  const hashes = images.map((f) => [f, createHash('sha256').update(readFileSync(`public/${f}`)).digest('hex')]);
  expect(Object.fromEntries(hashes)).toEqual(LOGO_FILES);
});

test('the app manifest uses only the logo files', () => {
  const icons = JSON.parse(readFileSync('public/manifest.json', 'utf8')).icons.map((i) => i.src.replace(/^\//, ''));
  expect(icons.sort()).toEqual(['favicon.ico', 'favicon.svg', 'icon-maskable-512.png', 'logo192.png', 'logo512.png']);
});

const template = readFileSync('index.html', 'utf8');
const pages = [
  ...renderPages().map((p) => [p.path, pageHtml(template, p)]),
  ['404 page', notFoundHtml(template, renderNotFound())],
];

test.each(pages)('%s has the logo in the tab, on a phone, when shared and in the header', (_, html) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const all = (selector, attr) => [...doc.querySelectorAll(selector)].map((el) => el.getAttribute(attr));
  expect(all('link[rel~="icon"]', 'href')).toEqual(['/favicon.svg', '/favicon.ico']);
  expect(all('link[rel^="apple-touch-icon"]', 'href')).toEqual(['/apple-touch-icon.png']);
  expect(all('link[rel="manifest"]', 'href')).toEqual(['/manifest.json']);
  expect(all('meta[property="og:image"]', 'content')).toEqual(['https://www.9904.io/og-image.png']);
  expect(doc.querySelectorAll('.bm-header .bm-title__mark path')).toHaveLength(4);
});
