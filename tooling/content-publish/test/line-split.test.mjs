import assert from 'node:assert/strict';
import test from 'node:test';
import { cueLines } from '../../lesson-video/src/timing.mjs';
import { splitLines, withLines } from '../src/line-split.mjs';

const LINES = [
  'Take five hundred and forty.',
  'Three again: five.',
  'And five divided by five is one.',
];
// The voice: the short middle line is said slowly, with a pause after every sentence and a short
// gap inside the second one (after the colon).
const SPEECH = { start: 10, end: 20 };
const PAUSES = [
  { start: 12.6, end: 13 },
  { start: 14.2, end: 14.35 },
  { start: 17.3, end: 17.7 },
];

test('each caption line is found where the voice says it, not spread by its length', () => {
  const lines = splitLines(LINES, SPEECH.start, SPEECH.end, PAUSES);
  assert.deepEqual(lines, [
    { start: 10, end: 12.6 },
    { start: 13, end: 17.3 },
    { start: 17.7, end: 20 },
  ]);
  // Spread by length (the old way), the last caption would show 1.5 s before its line is said.
  const spread = cueLines(LINES, SPEECH.start, SPEECH.end);
  assert.ok(17.7 - spread[2].start > 1.5, JSON.stringify(spread));
});

test('a sentence split for the screen is divided by its characters inside its spoken span', () => {
  const lines = splitLines(
    ['The primes down the side give five hundred and forty', 'equals two squared.', 'Done.'],
    0,
    10,
    [{ start: 7.5, end: 8 }],
  );
  assert.equal(lines[0].start, 0);
  assert.equal(lines[1].end, 7.5, 'the sentence ends at the pause');
  assert.ok(Math.abs(lines[0].end - (7.5 * 52) / 71) < 0.01, JSON.stringify(lines));
  assert.equal(lines[1].start, lines[0].end);
  assert.deepEqual(lines[2], { start: 8, end: 10 });
});

test('a line that ends on a comma ends at the clear pause near it, not at a short gap', () => {
  const lines = splitLines(
    ['Fifty-six divided by seven is eight,', 'and the signs differ, so it is negative eight.'],
    0,
    5,
    [
      { start: 1.7, end: 1.78 },
      { start: 2.15, end: 2.3 },
    ],
  );
  assert.deepEqual(lines, [
    { start: 0, end: 2.15 },
    { start: 2.3, end: 5 },
  ]);
});

test('every scene of the timings gets its lines, in absolute seconds', () => {
  const scenes = [{ narration: LINES.join(' ') }, { narration: 'One line only.' }];
  const timings = withLines(
    [
      { scene: 1, ...SPEECH },
      { scene: 2, start: 22, end: 24 },
    ],
    scenes,
    [...PAUSES, { start: 20, end: 22 }],
  );
  assert.equal(timings[0].lines.length, 3);
  assert.equal(timings[0].lines[2].start, 17.7);
  assert.deepEqual(timings[1].lines, [{ start: 22, end: 24 }]);
});

test('without pauses enough for its sentences (a silent recording) lines share the span by length', () => {
  const lines = splitLines(['One two three.', 'Four five six seven.'], 0, 10, []);
  assert.equal(lines[0].start, 0);
  assert.equal(lines[1].end, 10);
  assert.ok(Math.abs(lines[0].end - (10 * 14) / 34) < 0.01, JSON.stringify(lines));
});
