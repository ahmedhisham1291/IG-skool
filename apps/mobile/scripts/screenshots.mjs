// Exports the app for the web with the gallery on, then captures every gallery page at
// 390 by 844 with Playwright. Pictures go to .screenshots/png/<id>.png.
//   pnpm screenshots              export, then capture
//   pnpm screenshots --no-export  capture the last export again
//   pnpm screenshots kit-arc welcome   capture only these ids
//   pnpm screenshots --dark [ids]  the same in the dark theme, into .screenshots/dark/
//   pnpm screenshots --store      the store set (STORE below) at Apple's and Google's sizes, as
//                                 JPEG (no alpha channel), into docs/store/screenshots/
//   pnpm screenshots --tablet     the store set at tablet window sizes, upright and turned, into
//                                 .screenshots/tablet/ (docs/adr/0106); ids after it capture
//                                 only those
// Uses the installed Google Chrome when there is one (PLAYWRIGHT_CHANNEL=chrome), else
// Playwright's own Chromium (`pnpm exec playwright install chromium`).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const webDir = join(root, '.screenshots', 'web');
const args = process.argv.slice(2);
const dark = args.includes('--dark');
const outDir = join(root, '.screenshots', dark ? 'dark' : 'png');
const only = args.filter((a) => !a.startsWith('--'));
const store = args.includes('--store');
const tablet = args.includes('--tablet');

// The store pictures (docs/store/app-store-checklist.md) in store order: the file's name and the
// gallery page it shows, then Apple's portrait sizes in points with the scale that gives the
// accepted pixel size.
const STORE_PAGES = [
  { file: 'learn-home', id: 'store-learn' },
  { file: 'lesson-notes', id: 'store-lesson' },
  { file: 'quiz-correct', id: 'store-quiz' },
  { file: 'exam-question', id: 'store-exam' },
  { file: 'lab-ready', id: 'store-lab' },
  { file: 'kid-page', id: 'store-kid' },
];
// Google Play: 9:16, each side 1,080 to 3,840 px (docs/store/listing.md, "Screenshots").
const STORE_SIZES = [
  { dir: 'ios/iphone-6.9', width: 440, height: 956, scale: 3 }, // 1320 x 2868
  { dir: 'ios/iphone-6.3', width: 402, height: 874, scale: 3 }, // 1206 x 2622
  { dir: 'ios/ipad-13', width: 1032, height: 1376, scale: 2 }, // 2064 x 2752
  { dir: 'android/phone', width: 360, height: 640, scale: 3 }, // 1080 x 1920
  { dir: 'android/tablet-7', width: 612, height: 1088, scale: 2 }, // 1224 x 2176
  { dir: 'android/tablet-10', width: 810, height: 1440, scale: 2 }, // 1620 x 2880
];
// Tablet windows in points, upright and turned: iPad 13-inch, iPad 11-inch, a 10-inch Android
// tablet, and an iPad in split view.
const TABLET_SIZES = [
  { dir: 'ipad-13', width: 1032, height: 1376 },
  { dir: 'ipad-13-turned', width: 1376, height: 1032 },
  { dir: 'ipad-11', width: 834, height: 1194 },
  { dir: 'android-10-turned', width: 1280, height: 800 },
  { dir: 'ipad-split', width: 507, height: 1024 },
];
const storeDir = resolve(root, '..', '..', 'docs', 'store', 'screenshots');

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
// The lab is a sandboxed frame; in its own process Chrome draws it at 1/scale of its size.
const browser = await chromium.launch({
  channel,
  args: ['--disable-features=IsolateSandboxedIframes'],
});
const failures = [];

/** Opens one gallery page and waits for fonts, network and the arc's drawing to settle. */
async function open(page, id) {
  await page.goto(`${base}/dev/gallery/${id}${dark ? '?theme=dark' : ''}`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  // The arc draws once over 600 ms; the toast fades in over 180 ms.
  await page.waitForTimeout(900);
}

async function newPage(width, height, scale) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
    reducedMotion: 'no-preference',
  });
  page.on('pageerror', (error) => failures.push(String(error)));
  return page;
}

if (store) {
  for (const size of STORE_SIZES) {
    const dir = join(storeDir, size.dir);
    mkdirSync(dir, { recursive: true });
    const page = await newPage(size.width, size.height, size.scale);
    for (const [index, { file, id }] of STORE_PAGES.entries()) {
      await open(page, id);
      const name = `${String(index + 1).padStart(2, '0')}-${file}.jpg`;
      await page.screenshot({ path: join(dir, name), type: 'jpeg', quality: 92 });
      console.log(`captured ${size.dir}/${name}`);
    }
    await page.close();
  }
} else if (tablet) {
  for (const size of TABLET_SIZES) {
    const dir = join(root, '.screenshots', 'tablet', size.dir);
    mkdirSync(dir, { recursive: true });
    const page = await newPage(size.width, size.height, 1);
    for (const id of only.length > 0 ? only : STORE_PAGES.map((p) => p.id)) {
      await open(page, id);
      await page.screenshot({ path: join(dir, `${id}.png`) });
      console.log(`captured tablet/${size.dir}/${id}`);
    }
    await page.close();
  }
} else {
  const page = await newPage(390, 844, 2);
  await page.goto(`${base}/dev/gallery`);
  await page.waitForSelector('[data-testid^="gallery-"]');
  const ids = await page.$$eval('[data-testid^="gallery-"]', (nodes) =>
    nodes.map((n) => n.getAttribute('data-testid').slice('gallery-'.length)),
  );
  mkdirSync(outDir, { recursive: true });
  await page.screenshot({ path: join(outDir, 'gallery-index.png') });
  for (const id of ids.filter((id) => only.length === 0 || only.includes(id))) {
    await open(page, id);
    await page.screenshot({ path: join(outDir, `${id}.png`) });
    console.log(`captured ${id}`);
  }
}

await browser.close();
server.close();
if (failures.length > 0) {
  console.error(`Page errors:\n${failures.join('\n')}`);
  process.exit(1);
}
