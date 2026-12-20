// Builds the voiced timeline from one recording, used as recorded: each scene's speech is one
// untouched piece of the take (no tempo, pitch or spacing change), placed after a 0.8 s lead and
// followed by the last line's picture hold and a 1.5 s scene-end hold. The only silence added
// inside a scene is the pause after "Pause the video", brought to 5 s. Writes lib/voice.js (where
// each caption line is spoken; core.js times the pictures from it) and the voice track as a WAV
// at the take's own sample rate, with one overall loudness normalisation to -16 LUFS.
// Usage: node voice/build.mjs <align.json> <recording> <track.wav>
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';

const here = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [alignFile, recording, track] = process.argv.slice(2);
const align = JSON.parse(readFileSync(alignFile, 'utf8'));
const html = readFileSync(path.join(here, 'index.html'), 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:core|data|w3d)|scenes\/[^"]+)\.js)"/g,
))
  vm.runInContext(readFileSync(path.join(here, src), 'utf8'), ctx, { filename: src });
const scenes = ctx.Lesson.scenes; // silent timings: only text, holds and leads are read

const SR = 44100; // the take's own rate: no resampling
const pcm = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', recording, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'],
  {
    maxBuffer: 1 << 30,
  },
);
const src = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
const words = (s) => s.split(/\s+/).filter(Boolean);
const FPS = 30;
const LEAD = 0.8,
  TAIL = 1.5,
  PAUSE_HOLD = 5.0;

// Pauses inside a line, matched in order to the punctuation they follow: [word, start, end].
function marks(text, start, end, pauses) {
  const w = words(text);
  const cand = [];
  let chars = 0;
  const total = text.length;
  w.forEach((x, i) => {
    chars += x.length + 1;
    if (i < w.length - 1 && /[,;:.!?]["”]?$/.test(x)) cand.push({ w: i + 1, f: chars / total });
  });
  const out = [];
  let j = 0;
  for (const [ps, pe] of pauses) {
    const f = ((ps + pe) / 2 - start) / (end - start);
    let best = -1;
    for (let k = j; k < cand.length; k++)
      if (best < 0 || Math.abs(cand[k].f - f) < Math.abs(cand[best].f - f)) best = k;
    if (best < 0 || Math.abs(cand[best].f - f) > 0.25) continue;
    out.push([cand[best].w, +(ps - start).toFixed(3), +(pe - start).toFixed(3)]);
    j = best + 1;
  }
  return out;
}

const voice = {};
const pieces = []; // [srcFrom, srcTo, dstAt] in seconds: whole scenes, untouched
let sceneStart = 0;
const report = [];
const PAUSE_LINE = /^Pause the video/;
scenes.forEach((s, si) => {
  const A = align.scenes[si];
  const prevEnd = si ? align.scenes[si - 1].end : 0;
  const nextStart = si < scenes.length - 1 ? align.scenes[si + 1].start : align.length;
  const from = A.start - Math.min(0.15, (A.start - prevEnd) / 2);
  const to = Math.min(align.length, A.end + Math.min(0.25, (nextStart - A.end) / 2));
  // The scene's speech is one piece, except one cut in the pause after "Pause the video".
  const cuts = [];
  A.lines.forEach((v, i) => {
    if (PAUSE_LINE.test(v.text)) {
      const next = A.lines[i + 1].start;
      cuts.push({ at: (v.end + next) / 2, add: Math.max(0, PAUSE_HOLD - (next - v.end)) });
    }
  });
  const shift = (x) => cuts.reduce((d, c) => d + (x >= c.at ? c.add : 0), 0);
  let src0 = from;
  for (const c of [...cuts, { at: to, add: 0 }]) {
    pieces.push([src0, c.at, sceneStart + LEAD + (src0 - A.start) + shift(src0)]);
    src0 = c.at;
  }
  const local = (x) => LEAD + (x - A.start) + shift(x);
  const lines = s.lines.map((L, i) => {
    const v = A.lines[i];
    const a = local(v.start),
      b = local(v.end);
    report.push({
      scene: s.id,
      text: L.text,
      at: sceneStart + a,
      spoken: b - a,
      wpm: (words(L.text).length / (b - a)) * 60,
    });
    return {
      text: L.text,
      a: +a.toFixed(3),
      b: +b.toFixed(3),
      marks: marks(L.text, v.start, v.end, v.pauses),
    };
  });
  const last = s.lines.at(-1);
  const t = local(A.end) + (last.end - last.b) + 0.15;
  const dur = Math.round((t + TAIL) * FPS) / FPS;
  voice[s.id] = { dur, lines };
  sceneStart += dur;
});

const out = new Float32Array(Math.ceil(sceneStart * SR));
const FADE = Math.round(0.005 * SR);
for (const [from, to, at] of pieces) {
  const i0 = Math.max(0, Math.round(from * SR)),
    i1 = Math.min(src.length, Math.round(to * SR)),
    d0 = Math.round(at * SR);
  for (let i = i0; i < i1; i++) {
    const k = Math.min(1, (i - i0) / FADE, (i1 - i) / FADE);
    out[d0 + i - i0] += src[i] * k;
  }
}
const raw = track + '.f32';
writeFileSync(raw, Buffer.from(out.buffer));
if (out.some((x) => !Number.isFinite(x))) throw new Error('voice track has a bad sample');
// One overall gain to -16 LUFS (no limiter, no compression), held so the true peak stays under -1 dBTP.
const input = ['-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', raw];
const meter = execFileSync(
  'sh',
  [
    '-c',
    `ffmpeg -hide_banner -nostats ${input.join(' ')} -af ebur128=peak=true -f null - 2>&1 | tail -16`,
  ],
  { encoding: 'utf8' },
);
const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(meter)[1]);
const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(meter)[1]);
const gain = Math.min(-16 - I, -1 - peak);
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  ...input,
  '-af',
  `volume=${gain.toFixed(2)}dB`,
  '-c:a',
  'pcm_s16le',
  track,
]);
console.log(`loudness ${I} LUFS, true peak ${peak} dBFS, gain ${gain.toFixed(2)} dB`);
writeFileSync(
  path.join(here, 'lib/voice.js'),
  `// Written by voice/build.mjs from the recording: where each caption line is spoken (seconds in\n// its scene) and each scene's length. Delete this file to go back to the silent timings.\n(function (root) {\n  root.VOICE = ${JSON.stringify(voice)};\n})(typeof window !== 'undefined' ? window : globalThis);\n`,
);
writeFileSync(alignFile.replace(/\.json$/, '-report.json'), JSON.stringify(report, null, 1));
const fast = report.filter((r) => r.wpm > 150);
console.log(
  `total ${sceneStart.toFixed(2)} s; scenes ${Object.values(voice)
    .map((v) => v.dur.toFixed(1))
    .join(', ')}`,
);
console.log(`lines over 150 words a minute: ${fast.length} of ${report.length}`);
for (const r of fast) console.log(`  ${r.wpm.toFixed(0)} ${r.scene} ${r.text}`);
