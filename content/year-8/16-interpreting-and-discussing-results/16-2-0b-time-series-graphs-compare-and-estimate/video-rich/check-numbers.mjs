// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { juice, choc, mins, tea, hours, air, extra, sun, dark, steps } = ctx.window.D;
console.log(`juice: ${juice.join(', ')}; hot chocolate: ${choc.join(', ')} (weeks 1 to 6)`);
console.log(
  `tea at ${mins.join(', ')} minutes: ${tea.join(', ')}; changes ${steps(tea).join(', ')}`,
);
console.log(`half way between ${tea[1]} and ${tea[2]}: ${(tea[1] + tea[2]) / 2} degrees`);
console.log(
  `outside: ${hours.map((h, i) => `${h}:00 ${air[i]}`).join(', ')}; ${extra[0]}:00 ${extra[1]}`,
);
console.log(`bean plants: sunny ${sun.join(', ')}; dark ${dark.join(', ')} cm`);
console.log(`half way between weeks 4 and 5: ${(sun[3] + sun[4]) / 2} cm`);
