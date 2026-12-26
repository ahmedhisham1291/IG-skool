// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { ways, north, south, mixed, quiz } = ctx.window.D;
for (const c of [north, south])
  console.log(
    `${c.name} (${c.n}): ${ways.map((w, i) => `${w} ${c.freq[i]} = ${c.pct[i]}%`).join(', ')}`,
  );
console.log(`both campuses mixed: ${ways.map((w, i) => `${w} ${mixed[i]}`).join(', ')}`);
quiz.stems.forEach((s, i) =>
  console.log(
    `${[...quiz.leaves('north')[i]].reverse().join(' ')} | ${s} | ${quiz.leaves('south')[i].join(' ')}`,
  ),
);
