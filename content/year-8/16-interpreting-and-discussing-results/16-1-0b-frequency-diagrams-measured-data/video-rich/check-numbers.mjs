// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { times, classes, freq, wrongFreq, weekend, label, sum } = ctx.window.D;
console.log(`times: ${times.join(', ')} (${times.length} friends)`);
console.log(`classes ${classes.map(label).join(' | ')}: ${freq.join(', ')} = ${sum(freq)}`);
console.log(`Eslam's bars: ${wrongFreq.join(', ')}; ten or less ${wrongFreq[0] + wrongFreq[1]}`);
console.log(`ten or less from the list: ${times.filter((t) => t <= 10).length}`);
console.log(
  `weekend: ${weekend.join(' + ')} = ${sum(weekend)}; ten or less ${weekend[0] + weekend[1]}`,
);
