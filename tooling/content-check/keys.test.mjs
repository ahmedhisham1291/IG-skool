import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MONEY_UNITS } from '../../packages/shared/src/lesson-pack/course-rules.ts';
import { isNoise, keyRuleProblems, missingMoneyUnits, noiseInKey, noiseInText } from './keys.mjs';

test('a short decimal printed with binary noise is noise', () => {
  for (const n of [
    '15.600000000000001',
    '62.400000000000006',
    '249.60000000000002',
    '46.800000000000004',
    '3.6999999999999993',
    '0.30000000000000004',
    '434.99999999999994',
  ])
    assert.equal(isNoise(n), true, n);
});

test('calculator displays, recurring values, multiples of pi and short decimals are not noise', () => {
  for (const n of [
    '0.4444444444',
    '0.5555555556',
    '0.7777777777777778',
    '0.6666666666666666',
    '0.09090909090909091',
    '23.24778563656447',
    '91.10618695410399',
    '388.4955592153876',
    '0.05069573828972976',
    '62.4',
    '0.000001',
    '1256.637',
  ])
    assert.equal(isNoise(n), false, n);
});

test('noise is found in a text a kid reads', () => {
  assert.deepEqual(
    noiseInText('One face: $\\frac{1}{2} \\times 6 \\times 5.2 = 15.600000000000001$ cm$^2$.'),
    ['15.600000000000001'],
  );
  assert.deepEqual(noiseInText('The display shows $0.4444444444$ and $0.5555555556$.'), []);
});

test('noise is found in a key value and in its strings', () => {
  assert.deepEqual(noiseInKey({ value: 62.400000000000006, units: ['cm^2'] }), [
    '62.400000000000006',
  ]);
  assert.deepEqual(noiseInKey({ accepted: ['46.800000000000004 cm'] }), ['46.800000000000004']);
  assert.deepEqual(noiseInKey({ value: 0.7777777777777778, decimal_places: 2 }), []);
  assert.deepEqual(noiseInKey({ value: 23.24778563656447, sig_figs: 3 }), []);
});

const COST = ['pounds', 'EGP', 'LE', '£', 'L.E.', 'L.E', 'egyptian pounds'];

test('a money key lists every money unit', () => {
  assert.deepEqual(missingMoneyUnits(['EGP', 'LE', 'egyptian pounds']), ['pounds', '£']);
  assert.deepEqual(missingMoneyUnits(['EGP']), ['pounds', '£']);
  assert.deepEqual(missingMoneyUnits(['pounds', 'pound', 'LE', 'EGP']), ['£']);
  assert.deepEqual(missingMoneyUnits(COST), []);
  assert.deepEqual(missingMoneyUnits([...COST, 'pound', 'E£']), []);
  assert.deepEqual(missingMoneyUnits([...MONEY_UNITS]), []);
});

test('a key that is not about money is left alone', () => {
  assert.deepEqual(missingMoneyUnits(undefined), []);
  assert.deepEqual(missingMoneyUnits(['cm^2']), []);
  assert.deepEqual(missingMoneyUnits(['goals', 'more', 'goals per match']), []);
  assert.deepEqual(missingMoneyUnits(['lb', 'lbs', 'pounds']), []);
});

test('keyRuleProblems reads texts, keys and answer checks', () => {
  const pack = {
    questions: [
      { ref: 'py06', answer_key: { value: 62.400000000000006, units: ['cm^2'] } },
      { ref: 'tz19', answer_key: { value: 3000, units: ['EGP', 'LE', 'egyptian pounds'] } },
      { ref: 'ok', answer_key: { value: 3000, units: COST } },
      {
        ref: 'more',
        type: 'numeric',
        stem_md: 'How many more goals did A score than B?',
        answer_key: { value: 4, units: ['goals'] },
      },
    ],
  };
  const checks = {
    py06: { right: ['62.400000000000006'], wrong: ['46.8'] },
    ok: { right: ['3000', '£3000'], wrong: ['6000'] },
  };
  const texts = [
    ['py06.solution_md', 'Four faces: $4 \\times 15.6 = 62.400000000000006$.'],
    ['ok.stem_md', 'A calculator shows $0.4444444444$.'],
  ];
  assert.deepEqual(keyRuleProblems(pack, checks, texts), [
    'py06.solution_md: floating-point noise (62.400000000000006): write the short decimal',
    'py06.answer_key: floating-point noise (62.400000000000006): write the short decimal',
    'tz19.answer_key.units: a money key lists every money unit; add "pounds", "£"',
    'more.answer_key: the question asks for a difference ("more"); add "comparatives": ["more"], so that an answer with that word is not refused (docs/adr/0119)',
    'answer checks py06.right: floating-point noise (62.400000000000006): write the short decimal',
  ]);
});
