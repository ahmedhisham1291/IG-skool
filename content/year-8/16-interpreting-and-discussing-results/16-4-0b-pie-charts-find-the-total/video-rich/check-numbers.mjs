// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { fits, total, count, ...D } = ctx.window.D;
for (const [name, deg, n] of [
  ['cheese', 72, 12],
  ['juice, Year 8', 60, 40],
  ['juice, Year 9', 120, 40],
  ['juice, shop A', 120, 30],
  ['juice, shop B', 60, 20],
  ['chess, first club', 45, 15],
  ['chess, second club', 90, 15],
])
  console.log(
    `${name}: ${deg} degrees fits ${fits(deg)} times, ${n} people, total ${total(deg, n)}`,
  );
console.log(`pizzas: ${D.pizza.angles.map((a) => `${a} degrees = ${count(a, 60)}`).join(', ')}`);
console.log(
  `25% of ${D.pct.total} = ${(25 * D.pct.total) / 100}; 30% of 200 = ${(30 * 200) / 100}`,
);
