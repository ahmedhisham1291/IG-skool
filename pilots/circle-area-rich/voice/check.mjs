import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
const [pilotArg, track] = process.argv.slice(2);
const pilot = (await import('node:path')).resolve(pilotArg);
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
vm.runInContext(readFileSync(pilot + '/lib/voice.js', 'utf8'), ctx);
const V = ctx.VOICE;
const out = execFileSync(
  'sh',
  [
    '-c',
    `ffmpeg -hide_banner -nostats -i "${track}" -af silencedetect=noise=-38dB:d=0.08 -f null - 2>&1`,
  ],
  { encoding: 'utf8', maxBuffer: 1e8 },
);
const { parseSilences } = await import(
  pilot.replace(/\/pilots\/.*/, '') + '/tooling/content-publish/src/scene-split.mjs'
);
const sil = parseSilences(out);
// speech runs = complement of silences
const runs = [];
let t = 0;
for (const s of sil) {
  if (s.start > t) runs.push([t, s.start]);
  t = s.end;
}
let start = 0,
  worst = 0,
  at = '',
  n = 0;
for (const [id, sc] of Object.entries(V)) {
  for (const L of sc.lines) {
    const a = start + L.a,
      b = start + L.b;
    // first run overlapping the line
    // the speech run starting nearest to the caption (runs split at pauses of 0.08 s or more)
    const r = runs
      .filter((x) => x[0] > a - 0.5 && x[0] < b)
      .sort((x, y) => Math.abs(x[0] - a) - Math.abs(y[0] - a))[0];
    const d = r ? Math.abs(r[0] - a) : 99;
    n++;
    if (d > worst) {
      worst = d;
      at = `${id} ${L.text} (line ${a.toFixed(2)}, voice ${r?.[0].toFixed(2)})`;
    }
  }
  start += sc.dur;
}
console.log(
  `${n} lines; worst onset offset ${worst.toFixed(3)} s at ${at}; total ${start.toFixed(2)}`,
);
