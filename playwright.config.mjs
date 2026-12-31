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
