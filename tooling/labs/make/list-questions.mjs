// What a plain lab asks, without playing it (docs/LAB_GUIDE.md): every question with its answer and
// whether the checker proves it alone or lab.test.mjs must work it out in `hand`.
//   node tooling/labs/make/list-questions.mjs content/year-8/12-ratio-and-proportion [part of a lesson folder]
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { checksItself, questions, readLab } from '../plain-check.mjs';

const [chapter, only = ''] = process.argv.slice(2);
if (!chapter) {
  console.error('list-questions.mjs <chapter folder> [part of a lesson folder]');
  process.exit(2);
}
const answer = (q) => {
  if (q.parts)
    return q.parts.map((p) => (typeof p !== 'object' ? p : p.up ? `^{${p.v}}` : p.v)).join('');
  return Array.isArray(q.a) ? q.a.join(' | ') : q.options[q.a];
};
let wrong = 0;
for (const folder of readdirSync(chapter)
  .filter((f) => f.includes(only))
  .sort()) {
  const file = join(resolve(chapter), folder, 'lab.src.html');
  if (!existsSync(file)) continue;
  let data;
  try {
    ({ data } = readLab(pathToFileURL(file)));
  } catch {
    continue; // An older lab, not on the plain kit.
  }
  if (!data.practice) continue;
  console.log(`\n${folder}: "${data.title}"`);
  for (const q of questions(data)) {
    const proof = checksItself(q);
    if (proof === false) wrong += 1;
    const mark = proof === false ? 'WRONG' : proof ? 'proved' : 'by hand';
    const said = (text) => text.replaceAll('\n', ' / ');
    console.log(
      `  ${q.place} [${mark}] ${said(q.q)}${q.eq ? ` (${said(q.eq)})` : ''} -> ${said(answer(q))}`,
    );
  }
}
process.exit(wrong ? 1 : 0);
