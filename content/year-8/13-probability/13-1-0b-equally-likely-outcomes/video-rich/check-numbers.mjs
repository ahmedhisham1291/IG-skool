// Prints the counts behind the video from lib/data.js, which stops (throws) when one differs
// from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { dice, spin, total } = ctx.window.D;
const table = (list) => {
  const o = {};
  list.forEach((p) => (o[total(p)] = (o[total(p)] || 0) + 1));
  return Object.entries(o)
    .map(([k, n]) => `${k}: ${n}`)
    .join(', ');
};
console.log(`two dice, ${dice.length} outcomes, totals ${table(dice)}`);
console.log(`two spinners, ${spin.length} outcomes, totals ${table(spin)}`);
