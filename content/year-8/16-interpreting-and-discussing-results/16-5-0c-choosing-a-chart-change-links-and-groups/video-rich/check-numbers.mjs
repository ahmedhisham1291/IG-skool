// Prints every worked number of the video from lib/data.js, which stops (throws) when a number
// differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { bean, grew, jumps, lunch, scores, stems, leaves, sum } = ctx.window.D;
console.log(`bean plant: ${bean.join(', ')} cm; grew ${grew.join(', ')} cm`);
console.log(`height and jump: ${jumps.map((p) => `(${p.join(', ')})`).join(' ')}`);
console.log(`lunch: ${lunch.join(' + ')} = ${sum(lunch)} students`);
console.log(`scores: ${scores.join(', ')}`);
stems.forEach((s, i) => console.log(`${s} | ${leaves[i].join(' ')}`));
