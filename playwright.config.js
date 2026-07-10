const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 120000,
  // DemoQA is a live public environment that can be slow/rate-limited,
  // so retry once locally and twice on CI to absorb transient network blips.
  retries: process.env.CI ? 2 : 1,
  expect: {
    timeout: 15000
  },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://demoqa.com',
    headless: false,
    viewport: { width: 1280, height: 720 },
    actionTimeout: 15000,
    ignoreHTTPSErrors: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    // Slow every browser action down when SLOWMO (ms) is set, so a UI run is
    // easy to follow step by step. `npm run test:ui` sets it; default is 0.
    launchOptions: {
      slowMo: Number(process.env.SLOWMO) || 0
    }
  }
});
