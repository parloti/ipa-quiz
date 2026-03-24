import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  expect: { timeout: 5000 },
  forbidOnly: Boolean(process.env['CI']),
  fullyParallel: false,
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
    baseURL: 'http://127.0.0.1:4205',
    trace: 'on',
    video: 'on',
  },
  webServer: {
    command: 'npm run build:e2e && npm run serve:e2e',
    reuseExistingServer: false,
    timeout: 180_000,
    url: 'http://127.0.0.1:4205',
  },
  workers: 1,
});
