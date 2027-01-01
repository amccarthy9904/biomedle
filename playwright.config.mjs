// Browser tests against the review lab (npm run test:e2e). They start the review server on port 5173, or reuse
// one already running (npm run review). Each test opens a scenario from src/review/scenarios.js.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    // Second lock, after vite.config.js: no test can reach Google's ad servers with the live publisher ID.
    launchOptions: {
      args: ['--host-resolver-rules=MAP *.googlesyndication.com ~NOTFOUND, MAP *.doubleclick.net ~NOTFOUND, MAP fundingchoicesmessages.google.com ~NOTFOUND'],
    },
  },
  webServer: {
    command: 'npm run review',
    url: 'http://localhost:5173/biomedle/demo',
    reuseExistingServer: true,
    timeout: 60000,
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
});
