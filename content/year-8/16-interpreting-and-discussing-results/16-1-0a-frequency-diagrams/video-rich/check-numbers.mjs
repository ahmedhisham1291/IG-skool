// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { pencils, classes, freq, wrong, wrongFreq, episodes, label, sum } = ctx.window.D;
console.log(`pencils: ${pencils.join(', ')} (${pencils.length} students)`);
console.log(`classes ${classes.map(label).join(' | ')}: ${freq.join(', ')} = ${sum(freq)}`);
console.log(
  `overlapping ${wrong.map(label).join(' | ')}: ${wrongFreq.join(', ')} = ${sum(wrongFreq)}`,
);
console.log(`more in 5–9 than in 10–14: ${freq[1]} - ${freq[2]} = ${freq[1] - freq[2]}`);
console.log(`ten or more: ${freq[2]} + ${freq[3]} = ${freq[2] + freq[3]}`);
console.log(`episodes: ${episodes.freq.join(' + ')} = ${sum(episodes.freq)}`);
