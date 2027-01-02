import { readFileSync } from 'node:fs';
import { renderNotFound, renderPages } from './prerender';
import { PAGES } from './routes';
import { notFoundHtml, pageHtml, sitemap } from '../scripts/prerender.mjs';

const TEMPLATE = `<!DOCTYPE html><html><head>
    <meta
      name="description"
      content="old"
    />
    <meta property="og:title" content="old" />
    <meta
      property="og:description"
      content="old"
    />
    <meta property="og:url" content="https://www.9904.io/biomedle" />
    <title>old</title>
  </head><body><div id="root"></div></body></html>`;

test('every page in routes.js pre-renders with real content', () => {
  const pages = renderPages();
  expect(pages.map((p) => p.path)).toEqual(PAGES.map((p) => p.path));
  for (const p of pages) {
    expect(p.html).toContain('bm-title');
    expect(p.html.length).toBeGreaterThan(500);
  }
  expect(pages.find((p) => p.path === '/about').html).toContain('RESOLVE Ecoregions 2017');
  expect(pages.find((p) => p.path === '/about').html).toContain('the Philippines and Australia have mangroves');
  expect(pages.find((p) => p.path === '/biomedle').html).toContain('Guess the country from its biomes');
});

test('pageHtml sets the head tags and fills #root', () => {
  const html = pageHtml(TEMPLATE, { path: '/about', title: 'About & more', description: 'Say "hi"', html: '<p>x</p>' });
  expect(html).toContain('<title>About &amp; more</title>');
  expect(html).toContain('<meta name="description" content="Say &quot;hi&quot;" />');
  expect(html).toContain('<meta property="og:title" content="About &amp; more" />');
  expect(html).toContain('<meta property="og:url" content="https://www.9904.io/about" />');
  expect(html).toContain('<link rel="canonical" href="https://www.9904.io/about" />');
  expect(html).toContain('<div id="root"><p>x</p></div>');
  expect(html).not.toContain('content="old"');
});

test('pageHtml fails loudly when the template changes shape', () => {
  expect(() => pageHtml('<html></html>', { path: '/a', title: 't', description: 'd', html: '' })).toThrow(/expected one title/);
});

test('sitemap lists every page with its full URL', () => {
  const xml = sitemap([{ path: '/biomedle' }, { path: '/about' }], '2026-12-29');
  expect(xml).toContain('<loc>https://www.9904.io/biomedle</loc>');
  expect(xml).toContain('<loc>https://www.9904.io/about</loc>');
  expect(xml.match(/<lastmod>2026-12-29<\/lastmod>/g)).toHaveLength(2);
});

test('the 404 page is not for search engines and has no canonical link', () => {
  const html = notFoundHtml(TEMPLATE, renderNotFound());
  expect(html).toContain('<title>Page not found | Biomedle</title>');
  expect(html).toContain('<meta name="robots" content="noindex" />');
  expect(html).not.toContain('canonical');
  expect(html).toContain('There is no page at this address');
});

test('Amplify has rules for every page and old address, then the 404 page', () => {
  const rules = JSON.parse(readFileSync('hosting/amplify-rules.json', 'utf8'));
  const target = (source) => rules.find((r) => r.source === source && r.status === '200')?.target;
  for (const { path } of PAGES) {
    expect(target(path)).toBe(`${path}/index.html`);
    expect(target(`${path}/`)).toBe(`${path}/index.html`);
  }
  for (const path of ['/game', '/game/archive', '/gamestart']) expect(target(path)).toBe('/index.html');
  const last = rules.at(-1);
  expect(last).toMatchObject({ target: '/404.html', status: '200' });
  expect(rules.filter((r) => r.source.includes('<'))).toHaveLength(1);
  const unknown = new RegExp(last.source.slice(2, -2));
  for (const path of ['/does-not-exist', '/biomes/foo', '/.env', '/x/']) expect(path).toMatch(unknown);
  for (const path of ['/assets/index-abc.js', '/version.json', '/sitemap.xml', '/biomes/tundra-1600.webp', '/ads.txt']) expect(path).not.toMatch(unknown);
});

test('About names the licenses of the data it uses', () => {
  const { html } = renderPages().find((p) => p.path === '/about');
  expect(html).toContain('ESA WorldCover');
  expect(html.match(/creativecommons\.org\/licenses\/by\/4\.0/g)).toHaveLength(3);
});
