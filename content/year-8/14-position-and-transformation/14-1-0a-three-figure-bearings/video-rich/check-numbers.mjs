// Prints every bearing of the video from lib/data.js, which stops (throws) when one differs from
// what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { P, bearing, three, north, south } = ctx.window.D;
for (const [a, b] of [
  ['tent', 'well'],
  ['tent', 'flag'],
  ['tent', 'boat'],
  ['well', 'kiosk'],
  ['well', 'drawn'],
  ['boat', 'tower'],
  ['lighthouse', 'ship'],
  ['ship', 'lighthouse'],
])
  console.log(`${b} from ${a}: ${three(bearing(P[a], P[b]))}`);
console.log(`well after walking north: ${north.toFixed(1)} (more than 70)`);
console.log(`well after walking south: ${south.toFixed(1)} (less than 70)`);
