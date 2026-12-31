// mutate.mjs <chapter folder> : proves that the number tests of a chapter can say no (docs/LAB_GUIDE.md, section 5).
// It changes one answer of a built lab at a time, runs the lab's test and puts the lab back. The unchanged lab must
// pass first: a test that fails anyway proves nothing. Ends with an error when a change was not noticed.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) {
  console.error('mutate.mjs <chapter folder>');
  process.exit(2);
}
const passes = (file) => spawnSync('node', ['--test', file]).status === 0;
let bad = false;
for (const entry of readdirSync(folder, { withFileTypes: true })) {
  const { name } = entry;
  const lesson = entry.isDirectory() ? readdirSync(join(folder, name)) : [];
  // Only the plain labs with a number test; an old lab has no lab.src.html.
  if (!['lab.html', 'lab.src.html', 'lab.test.mjs'].every((f) => lesson.includes(f))) continue;
  const [lab, test] = ['lab.html', 'lab.test.mjs'].map((f) => join(folder, name, f));
  const html = readFileSync(lab, 'utf8');
  const from = html.indexOf('Kit.data(');
  if (!passes(test)) {
    bad = true;
    console.log(`${name}: its test fails before anything is changed`);
    continue;
  }
  // Every number that stands alone between the texts of `parts`: an answer that a kid types.
  // The 1 of `up: 1` only marks the box of an index.
  const spots = [
    ...html.slice(from).matchAll(/parts: \[((?:'(?:\\.|[^'\\])*'|[^\]'])*)\]/g),
  ].flatMap((m) =>
    [...m[1].matchAll(/'(?:\\.|[^'\\])*'|up: 1|low: 1|-?\d+(?:\.\d+)?/g)]
      .filter((n) => !/^['ul]/.test(n[0]))
      .map((n) => ({ at: from + m.index + 'parts: ['.length + n.index, text: n[0], line: m[1] })),
  );
  const missed = [];
  try {
    for (const { at, text, line } of spots) {
      writeFileSync(lab, html.slice(0, at) + (Number(text) + 1) + html.slice(at + text.length));
      if (passes(test)) missed.push(`${text} in ${line.replace(/\s+/g, ' ').trim()}`);
    }
  } finally {
    writeFileSync(lab, html);
  }
  bad ||= missed.length > 0;
  console.log(`${name}: ${spots.length} answers changed, ${spots.length - missed.length} noticed`);
  for (const m of missed) console.log(`  missed: ${m}`);
}
process.exit(bad ? 1 : 0);
