// Lays the narration take on the lesson's timeline untouched: each scene's speech is one
// continuous piece of the take, copied sample for sample to where core.js puts it (split only
// at the pause after "Pause the video"). Silence is added only between scenes and at that pause.
// Then one overall gain to about -16 LUFS: a plain volume change, no compression or limiting.
// Usage: node voice/mix.mjs <take.mp3> <out.m4a>
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';

const here = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [take, out] = process.argv.slice(2);
const html = readFileSync(path.join(here, 'index.html'), 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:core|voice|data|w3d)|scenes\/[^"]+)\.js)"/g,
))
  vm.runInContext(readFileSync(path.join(here, src), 'utf8'), ctx, { filename: src });
const { Lesson } = ctx;

const RATE = 48000,
  PAD = 0.15, // reach into the silence round each piece so no soft sound is cut
  FADE = 0.01; // fade in and out over 10 ms at the very ends of a piece (in silence)
const pcm = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', take, '-ac', '1', '-ar', `${RATE}`, '-f', 's16le', '-'],
  { maxBuffer: 1 << 30 },
);
const src = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2);
const total = Lesson.total();
const dst = new Int16Array(Math.ceil(total * RATE));
const clips = [];
let start = 0;
for (const s of Lesson.scenes) {
  for (const c of s.clips) clips.push({ ...c, at: c.at + start });
  start += s.dur;
}
const pieces = [];
clips.forEach((c, i) => {
  const prevTo = i ? clips[i - 1].to : 0,
    nextFrom = i + 1 < clips.length ? clips[i + 1].from : src.length / RATE;
  const pa = Math.min(PAD, c.from, (c.from - prevTo) / 2),
    pb = Math.min(PAD, (nextFrom - c.to) / 2);
  const f0 = Math.round((c.from - pa) * RATE),
    f1 = Math.min(src.length, Math.round((c.to + pb) * RATE)),
    d0 = Math.round((c.at - pa) * RATE),
    n = f1 - f0,
    fade = Math.round(FADE * RATE);
  for (let k = 0; k < n; k++) {
    const g = Math.min(1, (k + 1) / fade, (n - k) / fade);
    dst[d0 + k] = g === 1 ? src[f0 + k] : Math.round(src[f0 + k] * g);
  }
  pieces.push({ f0, d0, n });
  console.log(
    `piece ${i + 1}: take ${(f0 / RATE).toFixed(2)}-${(f1 / RATE).toFixed(2)} s at ${(d0 / RATE).toFixed(2)} s`,
  );
});
// check: every sample of every piece, away from the 10 ms ends, equals the take's
let diff = 0;
for (const { f0, d0, n } of pieces)
  for (let k = 480; k < n - 480; k++) if (dst[d0 + k] !== src[f0 + k]) diff++;
console.log(`samples differing from the take inside the pieces: ${diff}`);
const raw = out.replace(/\.[^.]+$/, '.raw');
writeFileSync(raw, Buffer.from(dst.buffer));
const inRaw = ['-f', 's16le', '-ar', `${RATE}`, '-ac', '1', '-i', raw];
const meas = spawnSync(
  'ffmpeg',
  ['-hide_banner', ...inRaw, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
  {
    encoding: 'utf8',
  },
).stderr;
const I = Number(
  meas
    .match(/I:\s+(-?[\d.]+) LUFS/g)
    .at(-1)
    .match(/-?[\d.]+/)[0],
);
const peak = Number(
  meas
    .match(/Peak:\s+(-?[\d.]+) dBFS/g)
    .at(-1)
    .match(/-?[\d.]+/)[0],
);
const gain = Math.min(-16 - I, -1 - peak); // never push the true peak over -1 dBFS
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  ...inRaw,
  '-af',
  `volume=${gain.toFixed(2)}dB`,
  '-c:a',
  'aac',
  '-b:a',
  '192k',
  out,
]);
console.log(
  `${total.toFixed(2)} s; take at ${I} LUFS, peak ${peak} dBFS; gain ${gain.toFixed(2)} dB`,
);
