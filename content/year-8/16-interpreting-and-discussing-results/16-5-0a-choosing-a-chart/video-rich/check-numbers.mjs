// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { clubs, a, b, total, all, angles } = ctx.window.D;
clubs.forEach((c, i) =>
  console.log(`${c}: 8A ${a[i]} + 8B ${b[i]} = ${total[i]} votes, ${angles[i]} degrees`),
);
console.log(
  `all: ${total.join(' + ')} = ${all}; football ${total[2]} of ${all} = 1/${all / total[2]}`,
);
