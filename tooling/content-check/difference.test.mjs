import assert from 'node:assert/strict';
import { test } from 'node:test';

import { differenceProblems, differenceWord } from './difference.mjs';

test('a stem that asks for a difference gives the word it asks with', () => {
  for (const [stem, word, units] of [
    ['How many **more** students read $5$ to $9$ books than $10$ to $14$?', 'more', ['students']],
    ['On average, how many more steps a day did one friend walk?', 'more', ['steps']],
    ['How many fewer goals did B score than A?', 'fewer', ['goals']],
    ['How many more members took less than $30$ minutes at B than at A?', 'more', ['members']],
    ['How much more water, in cm$^3$, can be poured in?', 'more', ['cm^3']],
    ['The $n$th term is $2n^2$. How much bigger is term $6$ than term $5$?', 'bigger', undefined],
    ['How many cm$^2$ greater is the area of B than the area of A?', 'greater', ['cm^2']],
    ['How many m$^2$ larger is the large bed?', 'larger', ['m^2']],
    ['How many minutes longer is the average at one?', 'longer', ['minutes']],
    ['How many cm longer than $10$ is the shorter rod?', 'longer', ['cm']],
    ['How many kilometres further does Omar drive?', 'further', ['km']],
    ['How many pounds less will the oldest child get?', 'less', ['EGP']],
    ['Estimate how many thousand pounds more the phone costs.', 'more', undefined],
    ['How many degrees warmer is it in Aswan?', 'warmer', ['°C']],
    ['How many players more does A have than B?', 'more', ['players']],
    ['By how many centimetres does it get shorter each hour?', 'shorter', ['cm']],
    ['By how many goals is the higher mean bigger than the lower mean?', 'bigger', ['goals']],
  ])
    assert.equal(differenceWord(stem, units), word, stem);
});

test('a stem that only uses such a word does not ask for a difference', () => {
  for (const [stem, units] of [
    ['How many students took **fewer than $20$** photos?', ['students']],
    ['How many values are more than $40$?', ['values']],
    ['On how many days did A have **more** visitors than B?', ['days']],
    ['How many of the five friends wait **longer** than the mean?', ['friends']],
    ['How many pupils taller than Ali are in the class?', ['pupils']],
    ['How many parcels have a mass of $4$ kg or more?', ['parcels']],
    ['One shorter side is $9$ cm. How long is the other shorter side?', ['cm']],
    ['There are more than $30$ but fewer than $40$ children. How many are there?', ['children']],
    ['How many times bigger is the area of B than the area of A?', undefined],
    ['How many times as tall as the shorter bar does the taller bar look?', undefined],
    ['What is the first term that is greater than $100$?', undefined],
    ['She is given more notes. How many notes was she given?', ['notes']],
    ['The larger answer is $30$. Find the difference between the two answers.', undefined],
  ])
    assert.equal(differenceWord(stem, units), null, stem);
});

const question = (stem_md, answer_key, type = 'numeric') => ({
  ref: 'q1',
  type,
  stem_md,
  answer_key: { value: 12, ...answer_key },
});
const AREA = 'How many cm$^2$ greater is A than B?';

test('the word goes into comparatives, with what says the same', () => {
  const missing = differenceProblems(question(AREA, { units: ['cm^2'] }));
  assert.equal(missing.length, 1);
  assert.match(missing[0], /^q1\.answer_key: .*\("greater"\); add "comparatives": \["greater"\]/);
  assert.equal(differenceProblems(question(AREA, { comparatives: ['more'] })).length, 1);
  assert.deepEqual(
    differenceProblems(question(AREA, { units: ['cm^2'], comparatives: ['greater', 'more'] })),
    [],
  );
  // "the higher mean" is said by the stem, so `higher` may be listed beside `bigger`.
  const mean = 'By how many goals is the higher mean bigger?';
  assert.deepEqual(differenceProblems(question(mean, { comparatives: ['bigger', 'higher'] })), []);
  assert.deepEqual(differenceProblems(question(AREA, { units: ['cm^2'] }, 'mcq')), []);
});

test('a word the stem does not say, or one listed as a unit, is refused', () => {
  assert.deepEqual(differenceProblems(question(AREA, { comparatives: ['greater', 'less'] })), [
    'q1.answer_key.comparatives: the question does not say less',
  ]);
  const units = ['cm^2', 'more', 'cm^2 greater'];
  assert.deepEqual(differenceProblems(question(AREA, { units, comparatives: ['greater'] })), [
    'q1.answer_key.units: a comparative word is not a unit; "comparatives" reads it, so take out "more", "cm^2 greater"',
  ]);
});

test('a stem that asks for no difference must not have the field', () => {
  for (const stem of ['How many times bigger is A than B?', 'How many values are more than $4$?'])
    assert.deepEqual(differenceProblems(question(stem, { comparatives: ['more'] })), [
      'q1.answer_key.comparatives: the question does not ask for a difference; take the field out',
    ]);
});

test('a word the engine does not read is listed as a unit too', () => {
  const stem = 'How many m$^2$ larger is A than B?';
  const comparatives = ['bigger', 'greater', 'more'];
  const without = differenceProblems(question(stem, { units: ['m^2'], comparatives }));
  assert.equal(without.length, 1);
  assert.match(without[0], /does not read "larger"/);
  const units = ['m^2', 'larger', 'm^2 larger'];
  assert.deepEqual(differenceProblems(question(stem, { units, comparatives })), []);
});
