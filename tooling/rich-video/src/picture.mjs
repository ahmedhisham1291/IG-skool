// The picture of a rich video (docs/adr/0116): the lesson's video-rich/index.html, drawn frame by
// frame in Chrome. The page exposes window.__scenes (each scene's length in seconds) and
// window.__setTime(t). Each scene is encoded to its own file and the files are joined with
// -c copy, exactly as the approved pilots were made. The page is served from the lesson's
// video-rich/ folder, the shared cast (`/cast/`) and the bundled fonts; every other request is
// refused, so nothing loads from the network.
import { spawn } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

export const FPS = 30;
const ORIGIN = 'http://lesson.local/';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
};
const here = import.meta.dirname;
const require = createRequire(import.meta.url);
const fontDir = (pkg) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files');

/** The folders the page may read, by URL prefix (the longest prefix wins). */
export function roots(pageDir) {
  return [
    ['fonts/jost/', fontDir('@fontsource-variable/jost')],
    ['fonts/inter/', fontDir('@fontsource-variable/inter')],
    ['cast/', path.resolve(here, '..', 'cast')],
    ['', path.resolve(pageDir)],
  ];
}

/** The file for a page request, or null when it is outside the served folders. */
export function fileFor(url, served) {
  if (!url.startsWith(ORIGIN)) return null;
  const rel = decodeURIComponent(url.slice(ORIGIN.length).split(/[?#]/)[0]);
  const [prefix, dir] = served.find(([p]) => rel.startsWith(p));
  const file = path.resolve(dir, rel.slice(prefix.length));
  return file.startsWith(dir + path.sep) && TYPES[path.extname(file)] ? file : null;
}

/** Opens the page; answers { page, scenes, shot, close }. */
export async function openPage(pageDir) {
  const served = roots(pageDir);
  const browser = await chromium.launch({
    // The Chromium build the approved videos were drawn with (the one this Playwright version
    // installs; the publish workflow sets RICH_CHROMIUM_PATH to it), else the machine's Chrome.
    executablePath:
      process.env.RICH_CHROMIUM_PATH || process.env.CHROMIUM_PATH || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', async (r) => {
    const file = fileFor(r.request().url(), served);
    if (!file) return r.abort();
    try {
      return r.fulfill({ body: await readFile(file), contentType: TYPES[path.extname(file)] });
    } catch {
      return r.abort();
    }
  });
  await page.goto(`${ORIGIN}index.html`);
  try {
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  } catch {
    await browser.close();
    throw new Error(`rich_page_not_ready ${errors.slice(0, 2).join('; ')}`.trim());
  }
  const scenes = await page.evaluate(() => window.__scenes);
  const cdp = await page.context().newCDPSession(page);
  const shot = async (t, format) => {
    await page.evaluate((x) => window.__setTime(x), t);
    const { data } = await cdp.send('Page.captureScreenshot', {
      format,
      quality: format === 'jpeg' ? 92 : undefined,
      optimizeForSpeed: true,
    });
    return Buffer.from(data, 'base64');
  };
  return { scenes, shot, errors, close: () => browser.close() };
}

function encode(args, feed) {
  return new Promise((ok, bad) => {
    const p = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err = (err + d).slice(-800)));
    p.on('error', bad);
    p.on('close', (c) => (c === 0 ? ok() : bad(new Error(`rich_encode_failed ${err.trim()}`))));
    if (feed)
      feed(p.stdin).then(
        () => p.stdin.end(),
        (e) => {
          p.kill();
          bad(e);
        },
      );
    else p.stdin.end();
  });
}

const SCENE_ARGS = (out) => [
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
  out,
];

/** How many scenes are drawn at once: RICH_RENDER_JOBS, else one less than the machine's cores. */
export function renderJobs(env = process.env, cores = availableParallelism()) {
  const asked = Number(env.RICH_RENDER_JOBS);
  return Number.isInteger(asked) && asked >= 1 ? Math.min(asked, 8) : Math.max(1, cores - 1);
}

/** Draws one scene (frames from `start`) into its own file, with one open page. */
async function renderScene(page, { i, start, dur }, work) {
  const tmp = path.resolve(work, `scene-${i + 1}.tmp.mp4`);
  const fin = path.resolve(work, `scene-${i + 1}.mp4`);
  const n = Math.round(dur * FPS);
  await encode(SCENE_ARGS(tmp), async (stdin) => {
    for (let f = 0; f < n; f++) {
      const buf = await page.shot(start + f / FPS, 'jpeg');
      if (!stdin.write(buf)) await new Promise((r) => stdin.once('drain', r));
    }
  });
  await rename(tmp, fin);
  return { fin, n };
}

/**
 * Renders the picture to `out` (an absolute path; the scene files go in `work`). Scenes are drawn
 * by `renderJobs()` pages at once, each scene into its own file, so the picture is the same
 * whatever the number. Answers the scene lengths. `log` gets one line per scene.
 */
export async function renderPicture({ pageDir, out, work, log = () => {} }) {
  await mkdir(work, { recursive: true });
  const first = await openPage(pageDir);
  const pages = [first];
  const files = [];
  try {
    // Each scene's first moment, summed in scene order exactly as one page would.
    let start = 0;
    const queue = first.scenes.map((dur, i) => {
      const job = { i, start, dur };
      start += dur;
      return job;
    });
    const jobs = Math.min(renderJobs(), queue.length);
    for (let k = 1; k < jobs; k++) pages.push(await openPage(pageDir));
    const t0 = Date.now();
    await Promise.all(
      pages.map(async (page) => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const { fin, n } = await renderScene(page, job, work);
          files[job.i] = fin;
          log(
            `rich.scene ${job.i + 1} frames=${n} elapsed_s=${((Date.now() - t0) / 1000).toFixed(0)} pages=${jobs}`,
          );
        }
      }),
    );
    const errors = pages.flatMap((p) => p.errors);
    if (errors.length > 0) throw new Error(`rich_page_error ${errors[0]}`);
  } finally {
    await Promise.all(pages.map((p) => p.close()));
  }
  // The join reads absolute paths: a relative one is taken from the list file's folder.
  const list = path.resolve(work, 'list.txt');
  await writeFile(list, files.map((f) => `file '${f}'`).join('\n'));
  await encode([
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
    path.resolve(out),
  ]);
  return first.scenes;
}

/** PNG stills of the page at the given seconds of the video, for the frame check. */
export async function stills(pageDir, times) {
  const page = await openPage(pageDir);
  try {
    const shots = [];
    for (const t of times) shots.push(await page.shot(t, 'png'));
    return { scenes: page.scenes, shots };
  } finally {
    await page.close();
  }
}
