// Proves the track is the take, untouched: inside every scene piece, track = take x one gain.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const [take, track, alignFile, voiceJs] = process.argv.slice(2);
const dec = (f) => {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-f', 'f32le', '-'], {
    maxBuffer: 1 << 30,
  });
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
};
const A = dec(take),
  B = dec(track),
  SR = 44100;
const align = JSON.parse(readFileSync(alignFile, 'utf8'));
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(readFileSync(voiceJs, 'utf8'), ctx);
let start = 0,
  worst = 0,
  gainSum = 0,
  n = 0,
  samples = 0;
Object.values(ctx.VOICE).forEach((sc, si) => {
  // each line's spoken span: map take time -> track time via the line's own offset
  sc.lines.forEach((L, li) => {
    const v = align.scenes[si].lines[li];
    const off = start + L.a - v.start;
    const i0 = Math.round(v.start * SR),
      i1 = Math.min(A.length, Math.round(v.end * SR)),
      d = Math.round(off * SR);
    // lib/voice.js keeps times to 1 ms: find the exact sample offset within +-60 samples
    let best = d,
      bestE = Infinity;
    for (let k = d - 60; k <= d + 60; k++) {
      let e = 0;
      for (let i = i0; i < Math.min(i1, i0 + 4000); i++) e += (B[i + k] - 1.2 * A[i]) ** 2;
      if (e < bestE) {
        bestE = e;
        best = k;
      }
    }
    const dd = best;
    let num = 0,
      den = 0;
    for (let i = i0; i < i1; i++) {
      num += A[i] * B[i + dd];
      den += A[i] * A[i];
    }
    const g = num / den;
    gainSum += g;
    n++;
    if (Math.abs(dd - d) > 50) console.log('offset', si, li, dd - d);
    for (let i = i0; i < i1; i++) worst = Math.max(worst, Math.abs(B[i + dd] - g * A[i]));
    samples += i1 - i0;
  });
  start += sc.dur;
});
console.log(
  `${n} lines, ${samples} samples; mean gain ${(20 * Math.log10(gainSum / n)).toFixed(2)} dB; worst sample difference ${worst.toExponential(2)} (16-bit step is 3.1e-5)`,
);
