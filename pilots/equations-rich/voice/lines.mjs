// dump scene lines (text, hold, gap, lead, tail) as JSON
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
const here=path.join(path.dirname(new URL(import.meta.url).pathname),'..');
const html=readFileSync(path.join(here,'index.html'),'utf8');
const ctx=vm.createContext({console}); ctx.globalThis=ctx; ctx.window=ctx;
for (const [,src] of html.matchAll(/<script src="\/((?:lib\/(?:core|data|w3d)|scenes\/[^"]+)\.js)"/g)) vm.runInContext(readFileSync(path.join(here,src),'utf8'),ctx);
console.log(JSON.stringify(ctx.Lesson.scenes.map(s=>({id:s.id,dur:s.dur,lines:s.lines.map(l=>({text:l.text,a:l.a,b:l.b,end:l.end}))}))));
