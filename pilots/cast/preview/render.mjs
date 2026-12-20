// Renders a cast preview page (sheet.html or yard.html) in headless Chrome, like the pilots'
// capture.mjs: the page exposes window.__size [w, h], window.__dur (seconds, 0 for a still) and
// window.__setTime(t). Only the files of pilots/cast/ and the bundled fonts are served.
// Usage: node render.mjs <page.html> <out.png|out.mp4> [--stills 1,4.5 --stills-dir dir]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const castDir = path.resolve(here, '..');
const [pageName, out, ...rest] = process.argv.slice(2);
const opt = (n) => (rest.includes(n) ? rest[rest.indexOf(n) + 1] : undefined);
const FPS = 30;
const ORIGIN = 'http://cast.local/';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
};
const ROOTS = {
  'fonts/jost/': path.join(here, 'node_modules/@fontsource-variable/jost/files/'),
  'fonts/inter/': path.join(here, 'node_modules/@fontsource-variable/inter/files/'),
  '': castDir + path.sep,
};

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.error('page error:', e.message));
page.on('console', (m) => m.type() === 'error' && console.error('page:', m.text()));
await page.route('**/*', async (r) => {
  const url = r.request().url();
  if (!url.startsWith(ORIGIN)) return r.abort();
  const rel = decodeURIComponent(url.slice(ORIGIN.length).split('?')[0]);
  const key = Object.keys(ROOTS).find((k) => rel.startsWith(k));
  const file = path.resolve(ROOTS[key], rel.slice(key.length));
  if (!file.startsWith(ROOTS[key])) return r.abort();
  try {
    return r.fulfill({
      body: await readFile(file),
      contentType: TYPES[path.extname(file)] || 'application/octet-stream',
    });
  } catch {
    return r.abort();
  }
});
await page.goto(`${ORIGIN}preview/${pageName}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const { size, dur } = await page.evaluate(() => ({ size: window.__size, dur: window.__dur }));
await page.setViewportSize({ width: size[0], height: size[1] });
const shot = (format) =>
  page.screenshot({ type: format, ...(format === 'jpeg' ? { quality: 92 } : {}) });

const stills = opt('--stills');
if (!dur || stills) {
  const dir = opt('--stills-dir') || path.dirname(out);
  await mkdir(dir, { recursive: true });
  for (const v of stills ? stills.split(',') : ['0']) {
    await page.evaluate((x) => window.__setTime(x), Number(v));
    await writeFile(stills ? path.join(dir, `${v}.png`) : out, await shot('png'));
  }
  await browser.close();
  process.exit(0);
}

const n = Math.round(dur * FPS);
const ff = spawn(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(FPS),
    '-c:v',
    'mjpeg',
    '-i',
    '-',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    out,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] },
);
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  await page.evaluate((x) => window.__setTime(x), i / FPS);
  const buf = await shot('jpeg');
  if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
  if (i % 150 === 0) console.log(`frame ${i}/${n} at ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
ff.stdin.end();
await new Promise((ok) => ff.on('close', ok));
await browser.close();
console.log(`done ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
