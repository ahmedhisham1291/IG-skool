// Writes captions.vtt from the scenes' narration lines and prints each scene's length and pace.
// Usage: node captions.mjs [--print]
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const here = path.dirname(new URL(import.meta.url).pathname);
const html = readFileSync(path.join(here, 'index.html'), 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:core|voice|data|w3d)|scenes\/[^"]+)\.js)"/g,
))
  vm.runInContext(readFileSync(path.join(here, src), 'utf8'), ctx, { filename: src });
const { Lesson } = ctx;
const ts = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
};
let out = 'WEBVTT\n',
  n = 0,
  start = 0,
  words = 0;
for (const s of Lesson.scenes) {
  const w = s.lines.reduce((a, l) => a + l.n, 0);
  words += w;
  if (process.argv.includes('--print'))
    console.log(
      `${s.id}: ${s.dur.toFixed(1)} s, ${w} words, ${((w / s.dur) * 60).toFixed(0)} words a minute of scene`,
    );
  for (const l of s.lines)
    out += `\n${++n}\n${ts(start + l.a)} --> ${ts(start + l.end)}\n${l.text}\n`;
  start += s.dur;
}
writeFileSync(path.join(here, 'captions.vtt'), out);
console.log(
  `total ${start.toFixed(1)} s (${Math.floor(start / 60)} min ${(start % 60).toFixed(0)} s), ${words} words, ${n} captions`,
);
