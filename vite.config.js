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
    server.middlewares.use((req, res, next) => {
      const fault = /(?:^|;\s*)biomedle_review=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
      if (req.url.split('?')[0] === '/version.json') {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ version: fault === 'new-version' ? 'newer' : 'dev' }));
      } else if (req.url.startsWith('/__img/') && (fault === 'map-fail' || fault === 'map-fail-once')) {
        if (fault === 'map-fail-once') res.setHeader('Set-Cookie', 'biomedle_review=; Path=/; Max-Age=0');
        res.statusCode = 503;
        res.setHeader('Cache-Control', 'no-store');
        res.end();
      } else next();
    });
  },
});

const BUILD_ID = Date.now().toString(36);

export default defineConfig(({ command, isSsrBuild }) => ({
  plugins: [react(), reviewFaults(), !isSsrBuild && versionFile(BUILD_ID)],
  define: { __BUILD_ID__: JSON.stringify(command === 'build' ? BUILD_ID : 'dev') },
  server: {
    port: 3000,
    // The review lab (npm run review, .env.review) loads map images through this same-origin path, because the
    // images CDN only allows https://www.9904.io to read pixels and the guess animation needs them.
    proxy: { '/__img': { target: 'https://d1ff8d0pbal9ws.cloudfront.net', changeOrigin: true, rewrite: (p) => p.replace(/^\/__img/, '') } },
  },
  // npm run preview serves the real index.html, ad tag included: let only our own scripts run.
  preview: { headers: { 'Content-Security-Policy': "script-src 'self'" } },
  // The SSR build of src/prerender.jsx only needs its module, not a second copy of public/.
  build: { outDir: 'build', copyPublicDir: !isSsrBuild },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    exclude: ['e2e/**', 'node_modules/**'],
  },
}));
