// Works the numbers of the video again from lib/data.js, which stops (throws) when one differs
// from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
const { D } = ctx.window;
console.log('bottle:', D.bottle.map((b) => `${b.f} of ${b.n} = ${b.p}`).join(' | '));
console.log('dice:', D.dice.join(' '), '| spinner:', D.five.join(' '));
console.log('spins:', D.spins.map((s) => `${s.who} ${s.f} of ${s.n}`).join(' | '));
