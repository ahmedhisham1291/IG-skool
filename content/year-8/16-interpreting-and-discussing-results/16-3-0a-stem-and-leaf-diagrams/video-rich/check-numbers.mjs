// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { rows, mode, median, range, ...D } = ctx.window.D;
for (const [name, list, stems] of [
  ['kicks', D.inOrder, D.kickStems],
  ['spelling points', D.spell, D.spellStems],
  ['typing times', D.typing, D.typingStems],
]) {
  console.log(`${name}: mode ${mode(list)}, median ${median(list)}, range ${range(list)}`);
  rows(list, stems).forEach((r, i) => console.log(`  ${stems[i]} | ${r.join(' ')}`));
}
