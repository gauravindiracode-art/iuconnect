import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // Set to false to prevent spreadsheet race conditions
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 1, // Strictly 1 worker to ensure spreadsheet consistency during multi-step flows
  reporter: 'html',
  /* Maximum time one test can run for. */
  timeout: 120 * 1000, 
  expect: {
    timeout: 15 * 1000,
  },
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'https://iuconnect-auth-portal-245923999841.us-west1.run.app/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    }
  ],
});