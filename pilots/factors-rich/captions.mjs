// Writes captions.vtt and script.md from the scenes' narration lines and prints each scene's
// length and pace.
// Usage: node captions.mjs [--print]
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const here = path.dirname(new URL(import.meta.url).pathname);
const html = readFileSync(path.join(here, 'index.html'), 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
// drawing modules are not needed for timing: stand-ins that return empty lists
for (const k of ['Work', 'Kids', 'Pl', 'HUD']) ctx[k] = new Proxy({}, { get: () => () => [] });
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:voice|core|data|w3d)|scenes\/[^"]+)\.js)"/g,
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
const TITLES = {
  s1: 'Hook: 24 players, equal teams, nobody sits out',
  s2: 'The idea: a factor divides exactly; factor pairs of 24',
  s3: 'Worked example (exam level): all the factors of 120',
  s4: 'With me: 100 photos in a rectangle, 10 × 10 written once',
  s5: 'The common mistake: the halving shortcut for 48',
  s6: 'Your turn, exam style: the factors of 90 [2 marks]',
  s7: 'Summary',
};
let md =
  '# Narration: Factors (L8-1.1a, rich look, Year 8 tone)\n\nThe captions are the narrator’s words. Timed by the recorded voice (`lib/voice.js`); each scene ends on a 1.5 s hold. Generated from the scene files (`scenes/*.js`), which are the source.\n';
Lesson.scenes.forEach((s, i) => {
  md += `\n## Scene ${i + 1}: ${TITLES[s.id]} (${s.dur.toFixed(1)} s)\n\n${s.lines.map((l) => l.text).join(' ')}\n`;
});
writeFileSync(path.join(here, 'script.md'), md);
console.log(
  `total ${start.toFixed(1)} s (${Math.floor(start / 60)} min ${(start % 60).toFixed(0)} s), ${words} words, ${n} captions`,
);
