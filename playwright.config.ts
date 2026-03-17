import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  expect: { timeout: 5000 },
  forbidOnly: Boolean(process.env['CI']),
  fullyParallel: true,
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  reporter: 'list',
  retries: process.env['CI'] === void 0 ? 0 : 1,
  testDir: 'e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm start',
    reuseExistingServer: true,
    timeout: 120_000,
    url: 'http://localhost:4200',
  },
});
