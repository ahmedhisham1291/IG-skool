// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { part, numbers, ...D } = ctx.window.D;
for (const [name, key] of [
  ['Year 8: beach, museum, lake', 'y8'],
  ['Year 9: beach, museum, lake', 'y9'],
  ['money last year: saves, food, games', 'last'],
  ['money this year: saves, food, games', 'now'],
  ['club P: padel, other', 'p'],
  ['club Q: padel, other', 'q'],
]) {
  const { total, angles } = D[key];
  const row = angles.map((a, i) => `${a} degrees = ${part(a).join('/')} = ${numbers(D[key])[i]}`);
  console.log(`${name} (total ${total}): ${row.join('; ')}`);
}
