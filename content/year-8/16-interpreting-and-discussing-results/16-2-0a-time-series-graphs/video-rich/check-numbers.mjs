// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { hours, cat, days, cups, steps } = ctx.window.D;
const signed = (a) => a.map((v) => (v > 0 ? `+${v}` : String(v))).join(', ');
console.log(`screen time: ${hours.join(', ')} hours; changes ${signed(steps(hours))}`);
console.log(`cat page: ${cat.join(', ')} followers; changes ${signed(steps(cat))}`);
console.log(
  `cups: ${days.map((d, i) => `${d} ${cups[i]}`).join(', ')}; changes ${signed(steps(cups))}`,
);
