// Prints every wheel of the video from lib/data.js, which stops (throws) when a number differs
// from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
for (const [name, w] of Object.entries(ctx.window.D))
  if (w.slices)
    console.log(
      `${name}: ${w.slices.map((s) => `${s.n} ${s.v}, not ${s.n} ${w.not(s.n)}`).join(' | ')}`,
    );
