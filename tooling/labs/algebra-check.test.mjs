import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt, lineSays, onlyOne, proved, same, sameRange } from './algebra-check.mjs';

test('an expression is worked out as it is written', () => {
  assert.equal(calc('3(*x* + 2) − 4', { x: 5 }), 17);
  assert.equal(calc('−*x*² + 1', { x: 3 }), -8);
  assert.equal(calc('[[*ab* + 2/4]]', { a: 2, b: 5 }), 3);
  assert.equal(calc('8([[*y*/4]] + 3)', { y: 8 }), 40);
  assert.equal(calc('*x* ÷ 8 × 7', { x: 16 }), 14);
  assert.equal(calc('2*q*(3 + *p*)', { q: 2, p: 1 }), 16);
  assert.throws(() => calc('3(*x* + 2', { x: 1 }));
  assert.throws(() => calc('*y*', { x: 1 }));
});

test('two expressions are the same only when every value agrees', () => {
  assert.ok(same('3(*x* + 5)', '3*x* + 15'));
  assert.ok(!same('3(*x* + 5)', '3*x* + 5'));
  assert.ok(!same('2*x*', '*x*²'));
});

test('equations and inequalities', () => {
  assert.ok(holdsAt('4*x* + 3 = 23', { x: 5 }));
  assert.ok(holdsAt('−3 ≤ *n* < 2', { n: -3 }));
  assert.ok(!holdsAt('−3 ≤ *n* < 2', { n: 2 }));
  assert.ok(sameRange('2 < *y* ≤ 9', '9 ≥ *y* > 2', 'y'));
  assert.ok(!sameRange('2 < *y* ≤ 9', '9 > *y* ≥ 2', 'y'));
  assert.equal(lineSays({ rays: [{ at: -4, in: true, dir: 1 }] }, 'x'), '*x* ≥ −4');
});

test('a wrong answer is not proved', () => {
  const q = (text, ...parts) => ({ q: text, parts });
  assert.deepEqual(proved(q('Expand 5(4*x* + 9).', 20, '*x* + ', 45)), [20, 45]);
  assert.throws(() => proved(q('Expand 5(4*x* + 9).', 20, '*x* + ', 9)));
  assert.deepEqual(proved(q('Solve 6*x* + 5 = 47.', '6*x* = ', 42, '\n*x* = ', 7)), [42, 7]);
  assert.throws(() => proved(q('Solve 6*x* + 5 = 47.', '*x* = ', 8)));
  assert.deepEqual(proved(q('Find 3*x* − 7 when *x* = −4.', -19, '')), [-19]);
  assert.throws(() => proved(q('Find 3*x* − 7 when *x* = −4.', 5, '')));
  assert.deepEqual(proved(q('Work out −24 ÷ 0.4.', -60, '')), [-60]);
  assert.throws(() => proved(q('Work out 0.07 × 0.9.', 0.63, '')));
  assert.throws(() => onlyOne({ q: '', a: 0, options: ['2*x*', '*x* + *x*'] }, '2*x*'));
});
