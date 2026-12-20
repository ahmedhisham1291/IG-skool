// Builds the voiced timeline from one recording: every caption line is cut from the recording at
// the span align.mjs found and laid on the lesson's timeline with a pause after it (at least
// 0.6 s, 1.0 s after a question, the line's picture hold plus 0.15 s when that is longer: 5 s on
// "Pause the video"), a 0.8 s lead and a 1.5 s hold at each scene end. Writes lib/voice.js (the
// line times core.js uses) and the voice track as a 48 kHz WAV, normalised to -16 LUFS.
// Usage: node voice/build.mjs <align.json> <recording.wav> <track.wav>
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

const SR = 48000;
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
  MIN_GAP = 0.6,
  QUESTION_GAP = 1.0;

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
const pieces = []; // [srcFrom, srcTo, dstAt] in seconds
let sceneStart = 0;
const report = [];
scenes.forEach((s, si) => {
  const A = align.scenes[si];
  let t = LEAD;
  const lines = s.lines.map((L, i) => {
    const v = A.lines[i];
    const prevEnd = i ? A.lines[i - 1].end : A.start - 0.5;
    const nextStart = i < A.lines.length - 1 ? A.lines[i + 1].start : v.end + 0.6;
    const padA = Math.max(0, Math.min(0.15, (v.start - prevEnd) / 2));
    const padB = Math.max(0, Math.min(0.25, (nextStart - v.end) / 2));
    const a = t,
      b = a + (v.end - v.start);
    pieces.push([v.start - padA, v.end + padB, sceneStart + a - padA]);
    let gap = Math.max(MIN_GAP, L.end - L.b + 0.15);
    if (/\?["”]?$/.test(L.text)) gap = Math.max(gap, QUESTION_GAP);
    t = b + gap;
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
// Two-pass loudness normalisation (linear gain): measure, then apply.
const input = ['-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', raw];
const LN = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const measured = execFileSync(
  'sh',
  [
    '-c',
    `ffmpeg -hide_banner -nostats ${input.join(' ')} -af ${LN}:print_format=json -f null - 2>&1`,
  ],
  {
    encoding: 'utf8',
  },
);
const m = JSON.parse(measured.slice(measured.lastIndexOf('{')));
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  ...input,
  '-af',
  `${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
  '-ar',
  String(SR),
  '-c:a',
  'pcm_s16le',
  track,
]);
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
