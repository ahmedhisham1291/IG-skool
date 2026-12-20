#!/usr/bin/env node
// Renders one rich lesson video on a computer, as "Publish lessons" does (docs/adr/0116), with
// nothing uploaded:
//
//   node tooling/rich-video/render.mjs <lesson-dir> --take <take.mp3> --out <video.mp4>
//   node tooling/rich-video/render.mjs <lesson-dir> --stills 12.5,40 --out <folder>
//
// The take must be the one video-rich/voice.json names (its sha256). Needs ffmpeg and Chrome
// (CHROMIUM_PATH, default /usr/bin/google-chrome). Hold `flock /tmp/ig-render.lock` on a shared
// machine.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { stills } from './src/picture.mjs';
import { pageDirOf, produceRich } from './src/produce.mjs';

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    take: { type: 'string' },
    out: { type: 'string' },
    stills: { type: 'string' },
  },
});
const [lessonDir] = positionals;
if (!lessonDir || !opt.out || (!opt.take && !opt.stills)) {
  console.error('Usage: render.mjs <lesson-dir> --take <take.mp3> --out <video.mp4>');
  console.error('       render.mjs <lesson-dir> --stills 12.5,40 --out <folder>');
  process.exit(2);
}
const out = path.resolve(opt.out);
if (opt.stills) {
  const times = opt.stills.split(',').map(Number);
  await mkdir(out, { recursive: true });
  const result = await stills(pageDirOf(lessonDir), times);
  for (const [i, png] of result.shots.entries())
    await writeFile(path.join(out, `${times[i]}.png`), png);
  console.log(`scenes_s=${result.scenes.map((d) => d.toFixed(3)).join(',')}`);
} else {
  const work = path.join(path.dirname(out), `.work-${path.basename(path.resolve(lessonDir))}`);
  await mkdir(work, { recursive: true });
  const result = await produceRich({
    lessonDir,
    take: opt.take,
    out,
    work,
    log: (line) => console.log(line),
  });
  console.log(`rich.done ${JSON.stringify(result.numbers)}`);
}
