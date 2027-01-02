// Counts every tray of the video again from lib/data.js, which stops (throws) when a number differs
// from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { D } = ctx.window;
for (const name of ['coin', 'dice', 'times', 'exam']) console.log(`${name}: ${D[name].n} outcomes`);
for (let n = 2; n <= 12; n++)
  console.log(`total ${n}: ${D.total(n)} of 36 = ${D.low(D.total(n), 36).join('/')}`);
