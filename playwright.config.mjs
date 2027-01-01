// Browser tests against the review lab (npm run test:e2e). They start the review server on port 5173, or reuse
// one already running (npm run review). Each test opens a scenario from src/review/scenarios.js.
import { defineConfig, devices } from '@playwright/test';

// REVIEW_PORT runs them against another copy of the repo while 5173 is in use.
const PORT = process.env.REVIEW_PORT || '5173';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30000,
  fullyParallel: true,
  // GitHub's machines are slower: one retry there, and a test.only left in by mistake fails the run.
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Second lock, after vite.config.js: no test can reach Google's ad servers with the live publisher ID.
    launchOptions: {
      args: ['--host-resolver-rules=MAP *.googlesyndication.com ~NOTFOUND, MAP *.doubleclick.net ~NOTFOUND, MAP fundingchoicesmessages.google.com ~NOTFOUND'],
    },
  },
  webServer: {
    command: `npx vite --mode review --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/biomedle/demo`,
    reuseExistingServer: true,
    timeout: 60000,
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
});
