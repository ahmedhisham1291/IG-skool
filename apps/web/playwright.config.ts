import { defineConfig } from '@playwright/test';

// Runs against a production build (`next build` first). The gallery is switched on so the
// screenshots can show every screen with mock data. Uses the installed Google Chrome.

// The live project (e2e/live.spec.ts) runs on 3000, the Site URL of the local Supabase stack.
const PORT = Number(process.env.E2E_WEB_PORT ?? 3100);
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL,
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'smoke', testMatch: /smoke\.spec\.ts/ },
    { name: 'screenshots', testMatch: /screenshots\.spec\.ts/ },
    { name: 'live', testMatch: /live\.spec\.ts/ },
    { name: 'a11y', testMatch: /a11y\.spec\.ts/ },
  ],
  webServer: {
    command: `pnpm exec next start -p ${PORT} -H 127.0.0.1`,
    url: `${baseURL}/sign-in`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { WEB_GALLERY: 'on' },
  },
});
