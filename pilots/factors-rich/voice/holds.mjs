import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const here = process.argv[2];
const html = readFileSync(path.join(here, 'index.html'), 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
// drawing modules are not needed for timing: stand-ins that return empty lists
for (const k of ['Work', 'Kids', 'Pl', 'HUD']) ctx[k] = new Proxy({}, { get: () => () => [] });
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:core|data|w3d)|scenes\/[^"]+)\.js)"/g,
))
  vm.runInContext(readFileSync(path.join(here, src), 'utf8'), ctx, { filename: src });
console.log(
  JSON.stringify(
    ctx.Lesson.scenes.map((s) => ({
      lead: s.lead ?? 0.8,
      tail: s.tail ?? 1.5,
      holds: s.lines.map((l) => +(l.end - l.b).toFixed(3)),
    })),
  ),
);
