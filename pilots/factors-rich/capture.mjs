// Experiment harness (pilots only): renders a look sample page frame by frame, like
// tooling/lesson-video/render.mjs does: the page exposes window.__scenes (durations) and
// window.__setTime(t); each scene is encoded to its own file and the files are joined with
// -c copy. Every request outside the local files is refused.
// Usage: node capture.mjs <out.mp4> [--stills 3,12.5 --stills-dir dir] [--scenes 1,3]
// --scenes renders only those scenes again and reuses the other scene files of the last run.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFile, rename, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const sample = 'factors';
const [out, ...rest] = process.argv.slice(2);
const opt = (n) => (rest.includes(n) ? rest[rest.indexOf(n) + 1] : undefined);
const FPS = 30;
const ORIGIN = 'http://lesson.local/';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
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
const [vw, vh] = (opt('--size') || '1920x1080').split('x').map(Number);
const page = await browser.newPage({
  viewport: { width: vw, height: vh },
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
  // the shared cast (pilots/cast/) is the one folder outside the pilot that may be served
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
await page.goto(`${ORIGIN}index.html`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const scenes = await page.evaluate(() => window.__scenes);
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
  // a still is a global time in seconds, or scene:local-time (2:10.5)
  const toT = (v) => {
    if (!v.includes(':')) return Number(v);
    const [i, lt] = v.split(':').map(Number);
    return scenes.slice(0, i - 1).reduce((a, d) => a + d, 0) + lt;
  };
  for (const v of stills.split(',')) {
    const t = toT(v);
    const t0 = Date.now();
    await page.evaluate((x) => window.__setTime(x), t);
    await writeFile(path.join(dir, `${v.replace(':', '-')}.png`), await shot('png'));
    console.log(`still ${t}s in ${Date.now() - t0} ms`);
  }
  await browser.close();
  process.exit(0);
}

const work = path.join(path.dirname(out), `.work-${sample}`);
await mkdir(work, { recursive: true });
const run = (cmd, args, feed) =>
  new Promise((ok, bad) => {
    const p = spawn(cmd, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (c) => (c === 0 ? ok() : bad(new Error(err.slice(-800)))));
    if (feed) feed(p.stdin).then(() => p.stdin.end());
    else p.stdin.end();
  });
const t0 = Date.now();
let start = 0;
const files = [];
for (const [i, dur] of scenes.entries()) {
  const tmp = path.join(work, `scene-${i + 1}.tmp.mp4`);
  const fin = path.join(work, `scene-${i + 1}.mp4`);
  const n = Math.round(dur * FPS);
  const only = opt('--scenes');
  if (
    only &&
    !only
      .split(',')
      .map(Number)
      .includes(i + 1)
  ) {
    files.push(fin);
    start += dur;
    continue;
  }
  await run(
    'ffmpeg',
    [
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
      '20',
      '-pix_fmt',
      'yuv420p',
      '-r',
      String(FPS),
      tmp,
    ],
    async (stdin) => {
      for (let f = 0; f < n; f++) {
        await page.evaluate((x) => window.__setTime(x), start + f / FPS);
        const buf = await shot('jpeg');
        if (!stdin.write(buf)) await new Promise((r) => stdin.once('drain', r));
      }
    },
  );
  await rename(tmp, fin);
  files.push(fin);
  start += dur;
  console.log(`scene ${i + 1}: ${n} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s so far`);
}
const list = path.join(work, 'list.txt');
await writeFile(list, files.map((f) => `file '${f}'`).join('\n'));
await run('ffmpeg', [
  '-y',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  list,
  '-c',
  'copy',
  '-movflags',
  '+faststart',
  out,
]);
const secs = (Date.now() - t0) / 1000;
console.log(
  `done: ${start.toFixed(1)} s of video in ${secs.toFixed(0)} s, ${(secs / start).toFixed(2)} s of compute per second of video`,
);
await browser.close();
