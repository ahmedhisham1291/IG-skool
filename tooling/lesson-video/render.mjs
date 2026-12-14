#!/usr/bin/env node
// Renders a lesson video from <lesson-dir>/video/script.md and <lesson-dir>/video/scenes.js.
//
//   node render.mjs <lesson-dir> [--audio audio.mp3 --timings timings.json] [--out dir]
//                   [--scenes 2,5] [--stills 12,80.5] [--no-captions]
//
// Frames are captured by stepping the page's clock (window.__setTime), never by recording in
// real time. Each scene is encoded to its own file; the files are joined without re-encoding.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { buildPage } from './src/page.mjs';
import { parseScript } from './src/script.mjs';
import { FPS, plan, readTimings, toVtt } from './src/timing.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    audio: { type: 'string' },
    timings: { type: 'string' },
    out: { type: 'string', default: path.join(here, 'out') },
    scenes: { type: 'string' },
    stills: { type: 'string' },
    'no-captions': { type: 'boolean', default: false },
  },
});
if (positionals.length !== 1) {
  console.error(
    'usage: node render.mjs <lesson-dir> [--audio audio.mp3 --timings timings.json] [--out dir] [--scenes 2,5] [--stills 12,80.5] [--no-captions]',
  );
  process.exit(2);
}

const lessonDir = path.resolve(positionals[0]);
const videoDir = path.join(lessonDir, 'video');
const slug = path.basename(lessonDir);
const resolveIn = (f) =>
  path.isAbsolute(f) || existsSync(f) ? path.resolve(f) : path.join(videoDir, f);

function run(cmd, args, input) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err = (err + d).slice(-2000)));
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}: ${err}`)),
    );
    if (input) input(p.stdin);
  });
}

function probeSeconds(file) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      file,
    ]);
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.on('error', reject);
    p.on('close', () => resolve(Number(out.trim())));
  });
}

async function openPage(source) {
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  );
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  // Everything is inlined; refuse any request so a stray URL can never reach a CDN.
  await page.route('**/*', (r) => r.abort());
  await page.setContent(await buildPage(source), { waitUntil: 'load' });
  await page.evaluate(async () => {
    const faces = [
      '500 40px Jost',
      '400 40px Inter',
      '500 40px Inter',
      '40px KaTeX_Main',
      'italic 40px KaTeX_Math',
      '40px KaTeX_Size1',
      '40px KaTeX_Size2',
      '40px KaTeX_AMS',
    ];
    await Promise.all(faces.map((f) => document.fonts.load(f)));
    await document.fonts.ready;
  });
  const cdp = await page.context().newCDPSession(page);
  return { browser, page, cdp };
}

const shot = async (cdp, format) =>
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

async function main() {
  const scenes = parseScript(await readFile(path.join(videoDir, 'script.md'), 'utf8'));
  const source = await readFile(path.join(videoDir, 'scenes.js'), 'utf8');
  const timings = opt.timings
    ? readTimings(JSON.parse(await readFile(resolveIn(opt.timings), 'utf8')), scenes.length)
    : null;
  const audio = opt.audio ? resolveIn(opt.audio) : null;
  if (audio && !existsSync(audio)) throw new Error('audio_not_found');
  const audioLength = audio ? await probeSeconds(audio) : 0;
  const planned = plan(scenes, { timings, audioLength });
  const captions = !opt['no-captions'];
  await mkdir(opt.out, { recursive: true });

  const { browser, page, cdp } = await openPage(source);
  const count = await page.evaluate(() => window.__scenes.length);
  if (count !== scenes.length)
    throw new Error(`scenes.js has ${count} scenes, script.md has ${scenes.length}`);
  const load = (i) =>
    page.evaluate(
      ([i, s]) =>
        window.__loadScene(i, s.duration, s.length, s.cues, s.captions, s.anchors, s.scripted),
      [i, { ...planned[i], captions }],
    );

  try {
    if (opt.stills) {
      const times = opt.stills.split(',').map(Number);
      for (const [n, t] of times.entries()) {
        const i = Math.max(
          0,
          planned.findLastIndex((s) => s.start <= t),
        );
        await load(i);
        await page.evaluate((t) => window.__setTime(t), t - planned[i].start);
        const file = path.join(opt.out, `${slug}-still-${n + 1}.png`);
        await writeFile(file, await shot(cdp, 'png'));
        console.log(`still ${file} (scene ${i + 1}, ${(t - planned[i].start).toFixed(2)} s)`);
      }
      return;
    }

    const began = Date.now();
    const work = path.join(opt.out, '.work', slug);
    await mkdir(work, { recursive: true });
    const only = opt.scenes ? new Set(opt.scenes.split(',').map(Number)) : null;
    const files = [];
    for (const [i, s] of planned.entries()) {
      const file = path.join(work, `scene-${String(s.number).padStart(2, '0')}-${s.frames}f.mp4`);
      files.push(file);
      if (only ? !only.has(s.number) && existsSync(file) : false) continue;
      await load(i);
      const tmp = file.replace(/\.mp4$/, '.part.mp4');
      const t0 = Date.now();
      let captured = 0;
      await run(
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
          '-an',
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-crf',
          '20',
          '-pix_fmt',
          'yuv420p',
          '-vf',
          'scale=1920:1080:out_range=tv,format=yuv420p',
          '-r',
          String(FPS),
          tmp,
        ],
        async (stdin) => {
          let last = null;
          for (let f = 0; f < s.frames; f++) {
            const changed = await page.evaluate((t) => window.__setTime(t), f / FPS);
            if (changed || !last) {
              last = await shot(cdp, 'jpeg');
              captured++;
            }
            if (!stdin.write(last)) await new Promise((r) => stdin.once('drain', r));
          }
          stdin.end();
        },
      );
      await rename(tmp, file);
      console.log(
        `scene ${s.number}: ${s.length.toFixed(1)} s, ${captured}/${s.frames} frames drawn, ${((Date.now() - t0) / 1000).toFixed(0)} s`,
      );
    }

    const list = path.join(work, 'list.txt');
    await writeFile(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n') + '\n');
    const out = path.join(opt.out, `${slug}.mp4`);
    const tmpOut = out.replace(/\.mp4$/, '.part.mp4');
    const args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list];
    if (audio)
      args.push(
        '-i',
        audio,
        '-map',
        '0:v',
        '-map',
        '1:a',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
      );
    else args.push('-c', 'copy');
    args.push('-movflags', '+faststart', tmpOut);
    await run('ffmpeg', args);
    await rename(tmpOut, out);
    await writeFile(path.join(videoDir, 'captions.vtt'), toVtt(planned));

    const total = planned.reduce((a, s) => a + s.length, 0);
    const secs = (Date.now() - began) / 1000;
    console.log(
      `${out}: ${total.toFixed(1)} s of video in ${secs.toFixed(0)} s (${((secs / total) * 60).toFixed(0)} s per minute of video)`,
    );
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
