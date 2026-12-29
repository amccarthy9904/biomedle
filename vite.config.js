import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  server: { port: 3000 },
  // The SSR build of src/prerender.jsx only needs its module, not a second copy of public/.
  build: { outDir: 'build', copyPublicDir: !isSsrBuild },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
}));
