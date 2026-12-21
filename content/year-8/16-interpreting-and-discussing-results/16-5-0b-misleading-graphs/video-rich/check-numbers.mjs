// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { stalls: s, back: b, uneven: u, picture: p, turn: t } = ctx.window.D;
console.log(
  `stalls: ${s.b} - ${s.start} = ${s.seenB}, ${s.a} - ${s.start} = ${s.seenA}, looks ${s.seenB}/${s.seenA} = ${s.looks}; really ${s.b}/${s.a} = ${s.really}; ${s.more} more`,
);
console.log(
  `backwards: ${b.hi} - s = ${b.times}(${b.lo} - s) -> ${b.hi} - s = ${b.rhs} - ${b.times}s -> 3s = ${b.s3} -> s = ${b.s}; check ${b.seenHi} = ${b.times} x ${b.seenLo}`,
);
console.log(
  `uneven: marks ${u.marks.join(', ')}, steps ${u.steps.join(', ')}; 20 -> ${u.gaps(20)} gaps, 100 -> ${u.gaps(100)} gaps; looks ${u.looks}, really ${u.really}; fixed ${u.fixed.join(', ')}`,
);
console.log(`picture: ${p.h} x ${p.w} = ${p.area}`);
console.log(
  `your turn: ${t.b} - ${t.start} = ${t.seenB}, ${t.a} - ${t.start} = ${t.seenA}, looks ${t.looks}; really ${t.b}/${t.a} = ${t.really}`,
);
