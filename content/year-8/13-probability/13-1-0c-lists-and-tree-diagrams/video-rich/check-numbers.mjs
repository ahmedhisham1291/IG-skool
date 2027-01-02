// Makes every list and tree of the video again from lib/data.js, which stops (throws) when a
// number differs from what the voice says. Run: node video-rich/check-numbers.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('./lib/data.js', import.meta.url), 'utf8'), ctx);
for (const [name, list] of Object.entries(ctx.window.D))
  if (Array.isArray(list))
    console.log(`${name}: ${list.length}: ${list.map((p) => p.join('')).join(' ')}`);
