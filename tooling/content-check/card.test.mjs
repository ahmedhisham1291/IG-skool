import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

import { cardParts } from '../../packages/shared/src/notes-card.ts';
import { cardProblems, cardWords, unbracedFormulas } from './card.mjs';

const lessonCard = [
  '## Remember',
  '',
  'An equation is a balance. **Whatever you do to one side, do the same to the other side.**',
  '',
  '## Key points',
  '',
  '- $3x$ means ${3 \\times x}$.',
  '- Undo with the opposite: $+$ and $-$ undo each other, $\\times$ and $\\div$ undo each other.',
  '- Undo the last step first: the $+$ or $-$, then the $\\times$ or $\\div$.',
  '- Write one line for each move.',
  '- Check: put your answer back in.',
  '',
  '## Example',
  '',
  '${3x + 4 = 19}$. Take $4$ from both sides: ${3x = 15}$.',
  '',
  'Divide both sides by $3$: ${x = 5}$.',
  '',
  'Check: ${3 \\times 5 + 4 = 19}$ ✓',
  '',
  '## Watch out',
  '',
  '${4x + 8 = 32}$: take $8$ from **both** sides, so ${4x = 24}$ and ${x = 6}$. Not ${4x = 32}$.',
].join('\n');

const recapCard = [
  '## Remember',
  '',
  '- **Multiplying decimals:** leave out the points and multiply. The answer has as many decimal places as the two numbers together.',
  '- **Using a known product:** the digits stay the same and the point moves.',
  '- **Estimating with decimals:** round each number to $1$ significant figure, and check the answer is close.',
  '',
  '## Key formulas',
  '',
  '${0.3 \\times 0.4 = 0.12}$',
  '',
  '## Watch out',
  '',
  'Put the point in before you drop end zeros: ${0.5 \\times 0.6 = 0.30 = 0.3}$, not ${0.03}$.',
].join('\n');

const recap = (notes_md, covers = 3) => ({
  kind: 'recap',
  notes_md,
  covers: Array.from({ length: covers }, (_, i) => `year-8/u/l${i}`),
});

test('a formula is one word; headings, pictures and marks are none', () => {
  assert.equal(cardWords('Area is ${\\pi r^2}$ in **cm²**'), 5);
  assert.equal(cardWords('![a circle](diagrams/c.png)'), 0);
  assert.equal(cardWords('- one two'), 2);
});

test('empty notes pass: a lesson may have none yet', () => {
  assert.deepEqual(cardProblems({ notes_md: '' }).problems, []);
  assert.deepEqual(cardProblems({}).problems, []);
});

test('the approved lesson card passes', () => {
  const r = cardProblems({ notes_md: lessonCard });
  assert.deepEqual(r.problems, []);
  assert.equal(r.words, 91);
});

test('long notes fail on the word limit', () => {
  const long = lessonCard.replace('Write one line for each move.', 'Write. '.repeat(60));
  const r = cardProblems({ notes_md: long });
  assert.ok(r.problems.some((p) => /words; a card has 60 to 120/.test(p)));
});

test('old-style notes with other headings fail', () => {
  const r = cardProblems({
    notes_md: `## Getting started\n\nHello.\n\n### Step 1\n\n${lessonCard}`,
  });
  assert.ok(r.problems.some((p) => p.startsWith('only ## headings')));
  assert.ok(r.problems.some((p) => p.startsWith('headings must be')));
});

test('a lesson card: parts in order, bullets only in Key points, one-line Watch out', () => {
  const swapped = lessonCard
    .replace('## Example', '## Tmp')
    .replace('## Key points', '## Example')
    .replace('## Tmp', '## Key points');
  assert.ok(
    cardProblems({ notes_md: swapped }).problems.some((p) => p.startsWith('headings must be')),
  );
  const twoLines = `${lessonCard}\n\nA second line.`;
  assert.ok(
    cardProblems({ notes_md: twoLines }).problems.some((p) => p.startsWith('Watch out: one line')),
  );
  const prose = lessonCard.replace(
    '- Write one line for each move.',
    'Write one line for each move.',
  );
  assert.ok(cardProblems({ notes_md: prose }).problems.includes('Key points: bullets only'));
});

test('the approved recap card passes, with or without Key formulas', () => {
  assert.deepEqual(cardProblems(recap(recapCard)).problems, []);
  const noFormulas = recapCard.replace(/## Key formulas\n\n.*\n\n/, '');
  assert.deepEqual(cardProblems(recap(noFormulas)).problems, []);
});

test('a recap card: one line per covered topic, at most 5', () => {
  assert.ok(
    cardProblems(recap(recapCard, 4)).problems.some((p) => p.startsWith('Remember: 3 lines')),
  );
  const extra = '\n- **More:** one more line here.'.repeat(3);
  const six = recapCard.replace('check the answer is close.', `check the answer is close.${extra}`);
  assert.ok(cardProblems(recap(six)).problems.some((p) => p.startsWith('Remember: 6 lines')));
  const lessonHeadings = recap(lessonCard);
  assert.ok(cardProblems(lessonHeadings).problems.some((p) => p.startsWith('headings must be')));
});

test('an inline formula with an operator or relation must be in braces', () => {
  assert.deepEqual(unbracedFormulas('$x$, $+$, $<$, $r^2$, $-3$, ${3x = 15}$, $$a = b$$'), []);
  assert.equal(unbracedFormulas('$3x = 15$ and $a + b$ and $2 < x$').length, 3);
});

/** Every pack.json under a folder. */
function packFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return packFiles(path);
    return entry === 'pack.json' ? [path] : [];
  });
}

test('no recap card in content/ draws its Remember as a formula box (D-31)', () => {
  const lessons = packFiles(resolve(import.meta.dirname, '../../content'))
    .map((file) => JSON.parse(readFileSync(file, 'utf8')).lesson)
    .filter((lesson) => lesson?.kind === 'recap' && (lesson.notes_md ?? '').trim() !== '');
  assert.ok(lessons.length > 0);
  for (const lesson of lessons) {
    const remember = cardParts(lesson.notes_md, 'recap').filter((p) => p.heading === 'Remember');
    assert.deepEqual(
      remember.map((p) => p.look),
      ['plain'],
      lesson.title,
    );
  }
});
