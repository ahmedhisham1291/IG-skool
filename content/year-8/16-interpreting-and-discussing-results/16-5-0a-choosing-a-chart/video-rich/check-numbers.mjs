// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const D = ctx.window.D;
const s = D.snacks;
console.log(
  `snacks: ${s.freq.join(' + ')} = ${s.total}; falafel ${s.freq[0]}/${s.total} x 360 = ${s.angles[0].toFixed(6)}; angles ${s.angles.map((a) => a.toFixed(1)).join(', ')} (sum ${s.angles.reduce((a, b) => a + b, 0).toFixed(6)})`,
);
console.log(`screen time: ${D.screen.hours.length} weeks`);
console.log(
  `scatter: ${D.scatter.pairs.length} students, correlation r = ${D.scatter.r.toFixed(3)} (negative: more screen time, less sleep)`,
);
console.log(
  `clubs: 8A ${D.clubs.a.join(',')} (${D.clubs.a.reduce((a, b) => a + b)}), 8B ${D.clubs.b.join(',')} (${D.clubs.b.reduce((a, b) => a + b)}); robotics ${D.clubs.b[3]} against ${D.clubs.a[3]}`,
);
console.log(
  `data: ${D.data.months.map((m, i) => `${m} ${D.data.gb[i].join('+')}=${D.data.totals[i]}`).join('; ')} GB`,
);
