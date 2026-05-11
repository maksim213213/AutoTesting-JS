// @ts-check
import { defineConfig, devices } from '@playwright/test';

// --- Runtime knobs (env vars / CLI flags) ----------------------------------
//   VIEWPORT_WIDTH  / VIEWPORT_HEIGHT — viewport size (default 1280x720)
//   runThis                            — run only tests whose title matches this RegExp
//   WORKERS         (or --workers=N)   — parallel worker count
//   CI=true                            — enables headless mode (set automatically by GitHub Actions)
const VIEWPORT = {
  width:  Number(process.env.VIEWPORT_WIDTH)  || 1280,
  height: Number(process.env.VIEWPORT_HEIGHT) || 720,
};

const RUN_THIS = process.env.runThis ?? process.env.RUN_THIS;

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  // Two retries in CI to absorb demoqa.com slowdowns from GitHub Actions runners.
  retries: process.env.CI ? 2 : 1,
  // Limit default parallelism: demoqa.com slows down under heavy load when
  // running Chromium + Firefox suites concurrently. CI can override with the
  // `--workers` flag or the WORKERS env var.
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : 2,

  // `runThis="some keyword" npx playwright test`  →  runs only matching tests.
  // Equivalent to Playwright's native `--grep` flag.
  grep: RUN_THIS ? new RegExp(RUN_THIS) : undefined,

  // Reporters:
  //   - `list`   — live progress in the terminal during the run
  //   - `html`   — full HTML report at ./playwright-report (open with `npm run test:report`).
  //                Embeds screenshots, videos and traces for failed tests.
  //   - `junit`  — JUnit XML at ./playwright-report/results.xml (for CI integration)
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'playwright-report/results.xml' }],
  ],
  use: {
    baseURL: 'https://demoqa.com',
    // Headless only in CI — locally the user wants to see the browser.
    headless: !!process.env.CI,
    viewport: VIEWPORT,
    // Error handling — capture screenshot, video and full trace whenever a test fails.
    // Artifacts land under `test-results/<test-name>/` (screenshot is `test-failed-1.png`).
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15000,
    // demoqa.com is sluggish from GitHub Actions runners — give it room to load.
    navigationTimeout: 60000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: VIEWPORT },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], viewport: VIEWPORT },
    },
  ],
});
