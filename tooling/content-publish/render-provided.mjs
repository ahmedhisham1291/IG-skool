#!/usr/bin/env node
// Renders a lesson video from a provided recording of its whole narration (one take, the text of
// narration-text.mjs): finds each scene by the pauses, brings the voice to the loudness target,
// renders with those timings, writes the captions from the same timings and checks the result
// against the quality bar. Nothing is uploaded and nothing leaves the machine.
//
//   node tooling/content-publish/render-provided.mjs <lesson-dir> <recording.mp3> [--out dir]
//
// Writes <out>/<lesson>.mp4, <lesson>.vtt and <lesson>.timings.json (default out: a temp folder).
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ffmpegTools, silences } from './src/audio.mjs';
import { checkRates, splitScenes } from './src/scene-split.mjs';
import { captionsFor, judge, readScenes, render } from './src/video.mjs';

const here = import.meta.dirname;
const root = path.resolve(here, '..', '..');
const config = JSON.parse(
  await (await import('node:fs/promises')).readFile(path.join(here, 'config.json'), 'utf8'),
);
const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string', default: path.join(root, '.cache', 'content-publish-provided') },
  },
});
if (positionals.length !== 2) {
  console.error('usage: render-provided.mjs <lesson-dir> <recording.mp3> [--out dir]');
  process.exit(2);
}
const lessonDir = path.resolve(positionals[0]);
const recording = path.resolve(positionals[1]);
const slug = path.basename(lessonDir);
const out = path.resolve(opt.out);
await mkdir(out, { recursive: true });
const voice = config.narration;

try {
  const scenes = await readScenes(lessonDir);
  const wav = path.join(out, `${slug}.narration.wav`);
  const seconds = await ffmpegTools.duration(recording);
  // The renderer needs a moment before the first word and after the last (config: lead-in, tail).
  await ffmpegTools.join(
    [{ silence: voice.lead_in_s }, { file: recording, seconds }, { silence: voice.tail_s }],
    wav,
    {
      lufs: voice.loudness_lufs,
      truePeak: voice.true_peak_db,
    },
  );
  const audioLength = await ffmpegTools.duration(wav);
  const timings = splitScenes(await silences(wav), audioLength, scenes.length);
  const rates = checkRates(
    timings,
    scenes.map((s) => s.narration.length),
  );
  console.log(`provided.${slug} rates=${JSON.stringify(rates)}`);
  const timingsFile = path.join(out, `${slug}.timings.json`);
  await writeFile(timingsFile, JSON.stringify({ scenes: timings }, null, 2));
  const narration = { file: wav, timingsFile, timings, audioLength };
  const vtt = captionsFor(scenes, narration);
  await writeFile(path.join(out, `${slug}.vtt`), vtt);
  const file = await render({
    rendererDir: path.join(root, 'tooling', 'lesson-video'),
    lessonDir,
    outDir: out,
    narration,
  });
  const verdict = judge({
    probe: await ffmpegTools.probe(file),
    loud: await ffmpegTools.loudness(file),
    vtt,
    scenes,
    narrated: true,
    voice,
  });
  console.log(`provided.${slug} quality=${JSON.stringify(verdict.numbers)}`);
  console.log(`provided.${slug} scenes=${JSON.stringify(timings.map((t) => [t.start, t.end]))}`);
  if (verdict.failures.length > 0) {
    console.log(`provided.${slug} FAILED ${verdict.failures.join(',')}`);
    process.exit(1);
  }
  console.log(`provided.${slug} ok ${file}`);
} catch (e) {
  console.log(`provided.${slug} FAILED ${e.message}`);
  process.exit(1);
}
