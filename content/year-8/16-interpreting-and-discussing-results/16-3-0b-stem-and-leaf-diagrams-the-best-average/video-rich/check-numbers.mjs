// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { rows, mode, median, total, mean, ...D } = ctx.window.D;
for (const [name, list, stems] of [
  ['crisps', D.crisps, D.crispStems],
  ['heights in cm', D.tall, D.tallStems],
]) {
  console.log(
    `${name}: total ${total(list)}, mean ${mean(list)}, median ${median(list)}, mode ${mode(list)}`,
  );
  rows(list, stems).forEach((r, i) => console.log(`  ${stems[i]} | ${r.join(' ')}`));
}
console.log(
  `the wrong way: ${D.rowMeans.join(', ')} make ${total(D.rowMeans)}, mean ${mean(D.rowMeans)}`,
);
console.log(`more than thirty: ${D.over.join(', ')}`);
