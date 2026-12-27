// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { total, mean, range, ...D } = ctx.window.D;
for (const name of ['hadeer', 'eslam', 'busA', 'busB']) {
  const a = D[name];
  console.log(
    `${name}: ${a.join(', ')}; total ${total(a)}, ${a.length} values, mean ${mean(a)}, range ${range(a)}`,
  );
}
