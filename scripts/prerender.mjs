// After `vite build` and the SSR build of src/prerender.jsx: write build/<page>/index.html for
// every page (its own title, description, canonical and og tags, plus pre-rendered markup inside
// #root) and build/sitemap.xml. Amplify rewrites each page path to its file (see README).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(ROOT, 'build');
const SSR = join(ROOT, 'build-ssr');
const ORIGIN = 'https://www.9904.io';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replace exactly one match of re in html, or fail the build. */
function replaceOnce(html, re, value, what) {
  const hits = html.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`));
  if (!hits || hits.length !== 1) throw new Error(`prerender: expected one ${what} in index.html, found ${hits ? hits.length : 0}`);
  return html.replace(re, value);
}

export function pageHtml(template, page) {
  const url = ORIGIN + page.path;
  let html = template;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`, 'title');
  html = replaceOnce(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(page.description)}" />`, 'description');
  html = replaceOnce(html, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(page.title)}" />`, 'og:title');
  html = replaceOnce(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(page.description)}" />`, 'og:description');
  html = replaceOnce(html, /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />\n    <link rel="canonical" href="${url}" />`, 'og:url');
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${page.html}</div>`, 'empty #root');
  return html;
}

/** The 404 page has no address of its own: no canonical link, and search engines must not list it. */
export function notFoundHtml(template, page) {
  return replaceOnce(pageHtml(template, page), /<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />', 'canonical');
}

export function sitemap(pages, date) {
  const urls = pages
    .map((p) => `  <url>\n    <loc>${ORIGIN}${p.path}</loc>\n    <lastmod>${date}</lastmod>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function main() {
  const { renderPages, renderNotFound } = await import(pathToFileURL(join(SSR, 'prerender.mjs')).href);
  const template = readFileSync(join(BUILD, 'index.html'), 'utf8');
  const pages = renderPages();
  for (const page of pages) {
    const file = join(BUILD, page.path.slice(1), 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageHtml(template, page));
    console.log(`prerender: ${page.path} -> ${file.slice(ROOT.length + 1)}`);
  }
  writeFileSync(join(BUILD, '404.html'), notFoundHtml(template, renderNotFound()));
  writeFileSync(join(BUILD, 'sitemap.xml'), sitemap(pages, new Date().toISOString().slice(0, 10)));
  console.log(`prerender: build/sitemap.xml (${pages.length} pages)`);
  rmSync(SSR, { recursive: true, force: true });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
