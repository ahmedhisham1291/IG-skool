import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const here = process.argv[2];
const html = readFileSync(here + '/index.html', 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:core|data|w3d)|scenes\/[^"]+)\.js)"/g,
))
  vm.runInContext(readFileSync(here + '/' + src, 'utf8'), ctx);
// Voice-only spellings (captions keep the approved text).
const say = (t) =>
  t
    .replace(/’/g, "'")
    .replace(/\bTeta\b/g, '/ˈtɛtɑ/')
    .replace(/\bfeteer\b/g, '/fəˈtiːr/')
    .replace(/\bA equals\b/g, '/eɪ/ equals');
const paras = ctx.Lesson.scenes.map((s) => s.lines.map((l) => say(l.text)).join(' '));
const text = paras.map((p) => '[slowly] ' + p).join('\n\n[long pause]\n\n');
writeFileSync(new URL('prompt.txt', import.meta.url), text);
console.log(
  text.length,
  'chars;',
  ctx.Lesson.scenes.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.n, 0), 0),
  'words',
);
