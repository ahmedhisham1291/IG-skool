// Lays the narration take on the lesson's timeline: every spoken chunk of every caption line
// is copied to the time core.js gives it, with silence between (the voice itself is never
// stretched or sped up), then normalised to about -16 LUFS.
// Usage: node voice/mix.mjs <take.mp3> <out.m4a>
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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
  PAD = 0.06, // reach a little into the silence round each chunk so no soft sound is cut
  FADE = 0.008;
const pcm = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', take, '-ac', '1', '-ar', `${RATE}`, '-f', 's16le', '-'],
  {
    maxBuffer: 1 << 30,
  },
);
const src = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2);
const total = Lesson.total();
const dst = new Int16Array(Math.ceil(total * RATE));
const clips = [];
let start = 0;
for (const s of Lesson.scenes) {
  for (const L of s.lines) for (const c of L.clips) clips.push({ ...c, at: c.at + start });
  start += s.dur;
}
clips.sort((p, q) => p.from - q.from);
clips.forEach((c, i) => {
  const prevTo = i ? clips[i - 1].to : 0,
    nextFrom = i + 1 < clips.length ? clips[i + 1].from : src.length / RATE;
  const pa = Math.min(PAD, (c.from - prevTo) / 2),
    pb = Math.min(PAD, (nextFrom - c.to) / 2);
  const f0 = Math.round((c.from - pa) * RATE),
    f1 = Math.round((c.to + pb) * RATE),
    d0 = Math.round((c.at - pa) * RATE),
    n = f1 - f0,
    fade = Math.round(FADE * RATE);
  for (let k = 0; k < n; k++) {
    const g = Math.min(1, (k + 1) / fade, (n - k) / fade);
    if (d0 + k >= 0 && d0 + k < dst.length) dst[d0 + k] += Math.round(src[f0 + k] * g);
  }
});
const raw = out.replace(/\.[^.]+$/, '.raw');
writeFileSync(raw, Buffer.from(dst.buffer));
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  '-f',
  's16le',
  '-ar',
  `${RATE}`,
  '-ac',
  '1',
  '-i',
  raw,
  '-af',
  'loudnorm=I=-16:TP=-1.5:LRA=11',
  '-ar',
  `${RATE}`,
  '-c:a',
  'aac',
  '-b:a',
  '160k',
  out,
]);
console.log(`${clips.length} clips, ${total.toFixed(2)} s`);
