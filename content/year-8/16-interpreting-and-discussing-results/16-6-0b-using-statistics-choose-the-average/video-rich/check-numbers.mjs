// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { sort, total, mean, mode, median, ...D } = ctx.window.D;
for (const name of ['money', 'shoes', 'shoes2', 'once', 'goals', 'walk', 'cat']) {
  const a = D[name];
  const m = mode(a).join(', ') || 'none';
  console.log(
    `${name}: ${sort(a).join(', ')}; mode ${m}, median ${median(a)}, total ${total(a)}, mean ${mean(a).toFixed(2)}`,
  );
}
