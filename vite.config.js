import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Each build gets its own id, compiled into the bundle and written to build/version.json, so an open tab can tell
// that a newer version is live (src/update.js).
const versionFile = (version) => ({
  name: 'biomedle-version',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify({ version })}\n` });
  },
});

// Dev server only: /version.json, and the faults the review lab scenarios ask for with the biomedle_review cookie
// (src/review/scenarios.js): new-version, map-fail-once, map-fail, storage-blocked, storage-full. It also takes the
// AdSense tag out of the page, so local runs never request ads with the live publisher ID.
const ADSENSE_TAG = /<script async src="https:\/\/pagead2\.googlesyndication\.com[^>]*><\/script>/;
const storageFaults = () => {
  if (window.location.pathname === '/biomedle/demo') return; // the lab itself needs storage
  const fault = /biomedle_review=([\w-]+)/.exec(document.cookie)?.[1];
  const refuse = (name) => () => { throw new DOMException(name, name); };
  if (fault === 'storage-blocked') Object.defineProperty(window, 'localStorage', { get: refuse('SecurityError') });
  if (fault === 'storage-full') Storage.prototype.setItem = refuse('QuotaExceededError');
};
// The enforced Content-Security-Policy from customHttp.yml, so local pages run under the same one as the live site.
const enforcedCsp = () => {
  const csp = /key: 'Content-Security-Policy'\s+value: "([^"]+)"/.exec(readFileSync('customHttp.yml', 'utf8'))?.[1];
  if (!csp) throw new Error('customHttp.yml: no enforced Content-Security-Policy');
  return csp;
};

// npm run preview answers page addresses the way Amplify does (hosting/amplify-rules.json), the page for unknown addresses included.
const amplifyRules = () => ({
  name: 'biomedle-amplify-rules',
  configurePreviewServer(server) {
    const rules = JSON.parse(readFileSync('hosting/amplify-rules.json', 'utf8'));
    const isFile = (path) => existsSync(join('build', path)) && statSync(join('build', path)).isFile();
    server.middlewares.use((req, res, next) => {
      const [path, query] = req.url.split('?');
      const rule = rules.find((r) => (r.source.startsWith('</') ? new RegExp(r.source.slice(2, -2)).test(path) : r.source === path));
      const search = query ? `?${query}` : '';
      if (rule?.status === '301') {
        res.writeHead(301, { Location: rule.target + search });
        res.end();
      } else if (rule) {
        req.url = rule.target + search;
        next();
      } else if (isFile(decodeURI(path))) next();
      else {
        res.writeHead(404);
        res.end();
      }
    });
  },
});

// Maps made but not uploaded yet, if the data repo sits next to this one: the review server shows them instead of the live ones.
const NEW_MAPS = '../biomedle_data/regen_out/game_maps';
const newMap = (url) => join(NEW_MAPS, basename(decodeURIComponent(url.split('?')[0])));

const reviewFaults = () => ({
  name: 'biomedle-review-faults',
  apply: 'serve',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      if (!ADSENSE_TAG.test(html)) throw new Error('index.html: AdSense tag not found, so it would load locally');
      return { html: html.replace(ADSENSE_TAG, ''), tags: [{ tag: 'script', children: `(${storageFaults})()`, injectTo: 'head-prepend' }] };
    },
  },
  configureServer(server) {
    const csp = enforcedCsp();
    server.middlewares.use((req, res, next) => {
      res.setHeader('Content-Security-Policy', csp);
      if (req.url === '/host-redirect.js') { // main.d1rbj0a51lsgkl.localhost stands in for Amplify's own address
        res.setHeader('Content-Type', 'text/javascript');
        res.end(readFileSync('public/host-redirect.js', 'utf8')
          .replace('.amplifyapp.com', '.localhost')
          .replace('https://www.9904.io', `http://localhost:${server.config.server.port}`));
        return;
      }
      const fault = /(?:^|;\s*)biomedle_review=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
      if (req.url.split('?')[0] === '/version.json') {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ version: fault === 'new-version' ? 'newer' : 'dev' }));
      } else if (req.url.startsWith('/__img/') && (fault === 'map-fail' || fault === 'map-fail-once')) {
        if (fault === 'map-fail-once') res.setHeader('Set-Cookie', 'biomedle_review=; Path=/; Max-Age=0');
        res.statusCode = 503;
        res.setHeader('Cache-Control', 'no-store');
        res.end();
      } else if (req.url.startsWith('/__img/') && existsSync(newMap(req.url))) {
        res.setHeader('Content-Type', 'image/webp');
        res.setHeader('Cache-Control', 'no-store');
        res.end(readFileSync(newMap(req.url)));
      } else next();
    });
  },
});

const BUILD_ID = Date.now().toString(36);

export default defineConfig(({ command, isSsrBuild }) => ({
  plugins: [react(), reviewFaults(), amplifyRules(), !isSsrBuild && versionFile(BUILD_ID)],
  define: { __BUILD_ID__: JSON.stringify(command === 'build' ? BUILD_ID : 'dev') },
  server: {
    port: 3000,
    // The review lab (npm run review, .env.review) loads map images through this same-origin path, because the
    // images CDN only allows https://www.9904.io to read pixels and the guess animation needs them.
    proxy: { '/__img': { target: 'https://d1ff8d0pbal9ws.cloudfront.net', changeOrigin: true, rewrite: (p) => p.replace(/^\/__img/, '') } },
  },
  // npm run preview serves the real index.html, ad tag included: let only our own scripts run.
  preview: { headers: { 'Content-Security-Policy': `script-src 'self'; ${enforcedCsp()}` } },
  // The SSR build of src/prerender.jsx only needs its module, not a second copy of public/.
  build: { outDir: 'build', copyPublicDir: !isSsrBuild },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    exclude: ['e2e/**', 'node_modules/**'],
  },
}));
