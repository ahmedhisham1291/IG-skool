import { availableParallelism } from 'node:os';
import { defineConfig } from '@playwright/test';

// The lesson labs (docs/adr/0034), each page alone under the lab policy, at phone and tablet
// size with touch. No server: the page is served from the bundled strings by a route handler.
// Uses the installed Google Chrome, like the other Playwright projects.
// Every test has a page of its own and no server to share, so they run in any order. A test mostly
// waits for the browser's next frame, so CI carries three workers for every two cores: six on the four
// cores of a public repository (docs/adr/0149), three on the two of a private one (docs/adr/0180).
export default defineConfig({
  testDir: './e2e',
  testMatch: /labs\.spec\.ts/,
  fullyParallel: true,
  workers: process.env.CI ? Math.ceil(availableParallelism() * 1.5) : 2,
  // A lab with 12 questions and long numbers takes about 25 seconds; every question is still played.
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
