import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  server: {
    port: 3000,
    // The review lab (npm run review, .env.review) loads map images through this same-origin path, because the
    // images CDN only allows https://www.9904.io to read pixels and the guess animation needs them.
    proxy: { '/__img': { target: 'https://d1ff8d0pbal9ws.cloudfront.net', changeOrigin: true, rewrite: (p) => p.replace(/^\/__img/, '') } },
  },
  // The SSR build of src/prerender.jsx only needs its module, not a second copy of public/.
  build: { outDir: 'build', copyPublicDir: !isSsrBuild },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    exclude: ['e2e/**', 'node_modules/**'],
  },
}));
