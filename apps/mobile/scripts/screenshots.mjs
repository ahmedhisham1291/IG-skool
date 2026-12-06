// Exports the app for the web with the gallery on, then captures every gallery page at
// 390 by 844 with Playwright. Pictures go to .screenshots/png/<id>.png.
//   pnpm screenshots              export, then capture
//   pnpm screenshots --no-export  capture the last export again
//   pnpm screenshots kit-arc welcome   capture only these ids
// Uses the installed Google Chrome when there is one (PLAYWRIGHT_CHANNEL=chrome), else
// Playwright's own Chromium (`pnpm exec playwright install chromium`).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const webDir = join(root, '.screenshots', 'web');
const outDir = join(root, '.screenshots', 'png');
const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith('--'));

if (!args.includes('--no-export')) {
  const result = spawnSync(
    'npx',
    ['expo', 'export', '--platform', 'web', '--output-dir', webDir, '--clear'],
    { cwd: root, stdio: 'inherit', env: { ...process.env, EXPO_PUBLIC_GALLERY: '1' } },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/** A static server with the single-page fallback the Expo Router web export needs. */
function serve() {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    let file = normalize(join(webDir, path));
    if (!file.startsWith(webDir)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(webDir, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

const channel =
  process.env.PLAYWRIGHT_CHANNEL ?? (existsSync('/usr/bin/google-chrome') ? 'chrome' : undefined);
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: 'no-preference',
});
const failures = [];
page.on('pageerror', (error) => failures.push(String(error)));

await page.goto(`${base}/dev/gallery`);
await page.waitForSelector('[data-testid^="gallery-"]');
const ids = await page.$$eval('[data-testid^="gallery-"]', (nodes) =>
  nodes.map((n) => n.getAttribute('data-testid').slice('gallery-'.length)),
);
mkdirSync(outDir, { recursive: true });
await page.screenshot({ path: join(outDir, 'gallery-index.png') });

for (const id of ids.filter((id) => only.length === 0 || only.includes(id))) {
  await page.goto(`${base}/dev/gallery/${id}`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  // The arc draws once over 600 ms; the toast fades in over 180 ms.
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(outDir, `${id}.png`) });
  console.log(`captured ${id}`);
}

await browser.close();
server.close();
if (failures.length > 0) {
  console.error(`Page errors:\n${failures.join('\n')}`);
  process.exit(1);
}
