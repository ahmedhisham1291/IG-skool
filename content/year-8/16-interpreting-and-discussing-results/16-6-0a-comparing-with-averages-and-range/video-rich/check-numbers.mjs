// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
for (const [name, s] of Object.entries(ctx.window.D))
  console.log(
    `${name}: ${s.values.join(', ')} | total ${s.total} / ${s.n} = mean ${s.mean} | in order ${s.ordered.join(', ')} -> median ${s.median} | ${s.modeCount > 1 ? `mode ${s.modes.join(' and ')} (x${s.modeCount})` : 'no mode'} | range ${s.max} - ${s.min} = ${s.range}`,
  );
