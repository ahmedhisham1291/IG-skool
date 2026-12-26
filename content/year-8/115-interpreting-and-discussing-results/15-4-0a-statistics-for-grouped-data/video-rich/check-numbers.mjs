// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
for (const [name, g] of Object.entries(ctx.window.D)) {
  console.log(`${name}: ${g.label.map((l, i) => `${l}: ${g.freq[i]}`).join(' | ')} | n = ${g.n}`);
  console.log(
    `  modal ${g.label[g.modal]} | running ${g.running.join(', ')}, places ${g.places.join(' and ')} -> median in ${g.label[g.medianIn[0]]} | range ${g.high} - ${g.low} = ${g.range}`,
  );
  console.log(
    `  ${g.mid.map((m, i) => `${m} x ${g.freq[i]}`).join(' + ')} = ${g.total}; / ${g.n} = mean ${g.mean} (smallest values: ${g.startTotal / g.n}; greatest: ${g.endTotal / g.n})`,
  );
}
