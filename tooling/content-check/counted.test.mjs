import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countedProblems, countedThings } from './counted.mjs';

test('a stem that asks how many gives the word it counts', () => {
  for (const [stem, ...things] of [
    ['About $250$ songs fit on $1$ GB. About how many songs fit on $16$ GB?', 'songs'],
    ['How many metres are there in $1$ megametre?', 'metres'],
    ['How many different group sizes are possible?', 'sizes'],
    ['How many integers $x$ satisfy $4 < x < 9$?', 'integers'],
    ['How many lines of symmetry does a square have?', 'lines'],
    ['How many pairs of parallel sides does it have?', 'pairs'],
    ['How many faces and vertices does it have altogether?', 'faces and vertices'],
    ['How many times do they leave together, counting both?', 'times'],
    ['How many cm$^2$ greater is A than B?', 'cm^2'],
    ['How many $\\text{cm}^3$ of water are left?', 'cm^3'],
    ['How many $\\mu$m long is the cell?', 'μm'],
    ['How many square metres of tiles does she need?', 'square metres'],
    ['How many kilometres per hour is that?', 'kilometres per hour'],
    ['How many GB does she have left?', 'GB'],
    ['How many **more** iced coffees did B serve than A?', 'coffees'],
    ['How many children are there?', 'children'],
    ['How many are parrots?', 'parrots'],
    ['On how many days did A have more visitors than B?', 'days'],
    ['There are $40$ pens in a box. If she buys $3$ boxes, how many pens is that?', 'pens'],
    ['The table shows how many books each reads. How many members read $2$ books?', 'members'],
    ['Work out how many litres are left.', 'litres'],
    ['What is the greatest number of bags she can make?', 'bags'],
    ['What is the smallest number of **bags of bread** she can buy?', 'bags'],
    ['How many hours, $h$, does it take?', 'hours'],
    ['How many faces does it have? How many edges does it have?', 'faces', 'edges'],
  ])
    assert.deepEqual(countedThings(stem), things, stem);
});

test('a stem that asks for something else, or gives no word, is left alone', () => {
  for (const stem of [
    'The table shows how many messages the office got each day. What is the mean?',
    'The list shows the number of windows in each room. Find the mode.',
    'What is the number of the fifth item chosen?',
    'The third side is a whole number of centimetres. What is the longest it can be?',
    'How many of them have rotational symmetry?',
    'How many of the five friends wait longer than the mean?',
    'How many should be from Year $8$?',
    'What is the largest integer $x$ such that $7x - 2 < 30$?',
  ])
    assert.deepEqual(countedThings(stem), [], stem);
});

const question = (stem_md, answer_key, type = 'numeric') => ({
  ref: 'q1',
  type,
  stem_md,
  answer_key,
});

test('the number with that word must be right on the real engine', () => {
  const songs = 'About how many songs fit on $16$ GB?';
  assert.deepEqual(countedProblems(question(songs, { value: 4000 })), [
    'q1.answer_key: the question asks how many songs, but "4000 songs" is marked wrong; add "songs" to "units"',
  ]);
  assert.equal(countedProblems(question(songs, { value: 4000, units: ['photos'] })).length, 1);
  assert.deepEqual(countedProblems(question(songs, { value: 4000, units: ['song'] })), []);
  assert.deepEqual(countedProblems(question(songs, { value: 4000 }, 'exact')), []);

  const metres = 'How many metres are there in $1$ megametre?';
  const [problem] = countedProblems(question(metres, { value: 1_000_000 }));
  assert.match(problem, /add "metres" to "units" and "unit_asked": true/);
  const key = { value: 1_000_000, units: ['m'], unit_asked: true, units_strict: true };
  assert.deepEqual(countedProblems(question(metres, key)), []);
});

test('another way to let the word in is as good', () => {
  const times = question('How many times bigger is B than A?', { value: 4, kind: 'multiplier' });
  assert.deepEqual(countedProblems(times), []);
  const more = { value: 15, units: ['students'], comparatives: ['more'] };
  assert.deepEqual(countedProblems(question('How many more students sing?', more)), []);
});
