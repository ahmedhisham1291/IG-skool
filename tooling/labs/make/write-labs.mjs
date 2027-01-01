// Writes the lab.src.html of plain labs (docs/LAB_GUIDE.md) from one short draft file, so that every
// lab has exactly the same page around it. The draft stays outside the repository.
//   node tooling/labs/make/write-labs.mjs <draft.js> content/year-8/<chapter> "Level 8, Chapter 12" [ratios]
// The draft holds one block for each lesson folder:
//   //// 12-1-0a-simplifying-ratios
//   var DATA = Kit.data({ title: ..., intro: ..., practice: [...], ... });
//   run([ steps ]);                or   run([ steps ], PICTURES);
// The last word names the kit part (charts, shapes, ratios, chances); without it the lab has none.
// Two parts, the second built on the first: "charts pairs".
// It replaces the lab.src.html that is there: after the first run, change that file, not the draft.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [draft, chapter, book, part] = process.argv.slice(2);
if (!draft || !chapter || !book) {
  console.error('write-labs.mjs <draft.js> <chapter folder> "<Book, Chapter N>" [kit part]');
  process.exit(2);
}
const NAMES = {
  charts: 'Charts',
  shapes: 'Shapes',
  ratios: 'Ratios',
  chances: 'Chances',
  circles: 'Circles',
  units: 'Units',
  pairs: 'Pairs',
  algebra: 'Algebra',
  intervals: 'Intervals',
  decimals: 'Decimals',
  sequences: 'Sequences',
  events: 'Events',
  bearings: 'Bearings',
  plane: 'Plane',
  solids: 'Solids',
  graphs: 'Graphs',
  equations: 'Equations',
  places: 'Places',
  powers: 'Powers',
  products: 'Products',
  changes: 'Changes',
  angles: 'Angles',
  surveys: 'Surveys',
  fractions: 'Fractions',
  curves: 'Curves',
  proportions: 'Proportions',
  builds: 'Builds',
  samples: 'Samples',
  mixed: 'Mixed',
  figures: 'Figures',
  patterns: 'Patterns',
  percents: 'Percents',
  moves: 'Moves',
  integers: 'Integers',
};
const last = part?.split(' ').at(-1);
if (part && !part.split(' ').every((name) => NAMES[name]))
  throw new Error(`no kit part ${part}: add it here and to EXTRAS in kit.mjs`);

const page = (title, script) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:"
    />
    <title>${title} lab</title>
    <!-- lab-kit: css -->
  </head>
  <body>
    <header>
      <div class="bar">
        <div class="brand">${title}<small>${book}</small></div>
        <button type="button" class="btn" id="reset">Reset</button>
      </div>
    </header>
    <main id="lab"></main>
    <!-- lab-kit: js -->
    <!-- lab-kit: plain -->
${part ? `    <!-- lab-kit: with ${part} -->\n` : ''}    <script>
      (function () {
        'use strict';
${script}
      })();
    </script>
  </body>
</html>
`;

for (const block of readFileSync(draft, 'utf8')
  .split(/^\/\/\/\/ /m)
  .slice(1)) {
  const slug = block.slice(0, block.indexOf('\n')).trim();
  const body = block.slice(block.indexOf('\n') + 1).trimEnd();
  const at = body.lastIndexOf('\nrun([');
  const end = body.lastIndexOf('\n]');
  if (at < 0 || end < at) throw new Error(`${slug}: the block must end with run([ steps ]);`);
  const steps = body.slice(at + 6, end);
  const own = /^,\s*([\s\S]*)\);?$/.exec(body.slice(end + 2))?.[1];
  const pictures = own ?? (part ? `${NAMES[last]}.pictures` : '{}');
  const folder = resolve(chapter, slug);
  const { title } = JSON.parse(readFileSync(join(folder, 'pack.json'), 'utf8')).lesson;
  writeFileSync(
    join(folder, 'lab.src.html'),
    page(
      title,
      `${body.slice(0, at)}\nLab.run(Object.assign({}, DATA, { pictures: ${pictures}, steps: [${steps}\n] }));`,
    ),
  );
  console.log(`${slug}: lab.src.html written`);
}
