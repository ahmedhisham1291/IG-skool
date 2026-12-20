// Renders one look sample frame by frame (window.__setTime(t)) and pipes the frames to ffmpeg.
// Every request outside the local files is refused.
// Usage: node capture.mjs <a|b|c> <out.mp4> [--stills 12.5,20 --stills-dir dir]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const [look, out, ...rest] = process.argv.slice(2);
const opt = (n) => (rest.includes(n) ? rest[rest.indexOf(n) + 1] : undefined);
const FPS = 30;
const ORIGIN = 'http://lesson.local/';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
};
const ROOTS = {
  'fonts/jost/': 'node_modules/@fontsource-variable/jost/files/',
  'fonts/inter/': 'node_modules/@fontsource-variable/inter/files/',
  'cast/': '../cast/',
  '': '',
};
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
});
page.on('console', (m) => m.type() === 'error' && console.error('page:', m.text()));
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.route('**/*', async (r) => {
  const url = r.request().url();
  if (!url.startsWith(ORIGIN)) return r.abort();
  const rel = decodeURIComponent(url.slice(ORIGIN.length).split('?')[0]);
  const key = Object.keys(ROOTS).find((k) => rel.startsWith(k));
  const file = path.join(here, ROOTS[key], rel.slice(key.length));
  const roots = [path.resolve(here), path.resolve(here, '../cast')];
  if (!roots.some((d) => file.startsWith(d + path.sep))) return r.abort();
  try {
    return r.fulfill({
      body: await readFile(file),
      contentType: TYPES[path.extname(file)] || 'application/octet-stream',
    });
  } catch {
    return r.abort();
  }
});
await page.goto(`${ORIGIN}index.html?look=${look}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const dur = await page.evaluate(() => window.__duration);
const cdp = await page.context().newCDPSession(page);
const shot = async (format) =>
  Buffer.from(
    (
      await cdp.send('Page.captureScreenshot', {
        format,
        quality: format === 'jpeg' ? 92 : undefined,
        optimizeForSpeed: true,
      })
    ).data,
    'base64',
  );

const stills = opt('--stills');
if (stills) {
  const dir = opt('--stills-dir') || path.dirname(out);
  await mkdir(dir, { recursive: true });
  for (const v of stills.split(',')) {
    await page.evaluate((x) => window.__setTime(x), Number(v));
    await writeFile(path.join(dir, `${look}-${v}.png`), await shot('png'));
  }
  await browser.close();
  process.exit(0);
}
const n = Math.round(dur * FPS);
const t0 = Date.now();
await new Promise((ok, bad) => {
  const args = [
    '-y',
    '-f',
    'image2pipe',
    '-c:v',
    'mjpeg',
    '-framerate',
    String(FPS),
    '-i',
    '-',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '19',
    '-pix_fmt',
    'yuv420p',
    '-r',
    String(FPS),
    '-movflags',
    '+faststart',
    out,
  ];
  const p = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  p.on('close', (c) => (c === 0 ? ok() : bad(new Error(err.slice(-800)))));
  (async () => {
    for (let i = 0; i < n; i++) {
      await page.evaluate((x) => window.__setTime(x), i / FPS);
      const buf = await shot('jpeg');
      if (!p.stdin.write(buf)) await new Promise((r) => p.stdin.once('drain', r));
    }
    p.stdin.end();
  })();
});
console.log(`done: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
await browser.close();
