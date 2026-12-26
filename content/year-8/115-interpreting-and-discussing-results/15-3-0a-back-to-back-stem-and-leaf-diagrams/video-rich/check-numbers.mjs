// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
for (const s of Object.values(ctx.window.D))
  console.log(
    `${s.name}: ${s.ordered.join(', ')} | mode ${s.modes.join(' and ')} (x${s.most}) | median ${s.median} (place ${s.middle.join(' and ')} of ${s.n}) | range ${s.max} - ${s.min} = ${s.range} | mean ${s.total} / ${s.n} = ${+s.mean.toFixed(2)}`,
  );
