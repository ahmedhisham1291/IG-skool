import { defineConfig } from '@playwright/test';

// The lesson labs (docs/adr/0034), each page alone under the lab policy, at phone and tablet
// size with touch. No server: the page is served from the bundled strings by a route handler.
// Uses the installed Google Chrome, like the other Playwright projects.
// Every test has a page of its own and no server to share, so they run in any order. A test mostly
// waits for the browser's next frame, so CI's four cores carry six workers (docs/adr/0149).
export default defineConfig({
  testDir: './e2e',
  testMatch: /labs\.spec\.ts/,
  fullyParallel: true,
  workers: process.env.CI ? 6 : 2,
  // A lab with 12 questions and long numbers takes about 25 seconds with six workers; every question is still played.
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { channel: 'chrome', hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 } } },
  ],
});
