// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { phones, hoops, steps, strong, weak, none, lasted } = ctx.window.D;
for (const [name, s] of Object.entries({ phones, hoops, strong, weak, none }))
  console.log(
    `${name}: r = ${s.r.toFixed(2)} | ${s.above} above and ${s.below} below the line | data from ${s.lo} to ${s.hi}`,
  );
console.log(`phone, 4 years: ${phones.at(4)} hours | 10 years: ${phones.at(10)} hours`);
console.log(`player, 5 hours: ${hoops.at(5)} = ${hoops.at(2)} + ${steps.more} x ${steps.each}`);
console.log(`the four-year-old phone lasted ${lasted} hours`);
