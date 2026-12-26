// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { turbo, mega, dogs, messages, arrived, est } = ctx.window.D;
for (const s of [turbo, mega, dogs])
  console.log(
    `${s.name}: ${s.points.map(([m, f]) => `(${m}, ${f})`).join(' ')} | total ${s.total} | most in ${s.labels[s.top]} | estimated mean ${est(s).toFixed(1)}`,
  );
for (const [s, limit] of [
  [turbo, 30],
  [dogs, 15],
]) {
  const b = s.below(limit);
  console.log(`${s.name} under ${limit}: ${b.n}/${s.total} = ${b.simple.join('/')}`);
}
console.log(`class ${messages.from}-${messages.to}: ${messages.sum} / 2 = ${messages.mid}`);
console.log(`Thursday's order: ${arrived} minutes`);
