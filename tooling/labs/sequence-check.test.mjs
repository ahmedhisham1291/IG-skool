// Tests of the sequence checker: it must also say no.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fits, kind, machine, numbers, outputs, ruled, run, termsOf } from './sequence-check.mjs';

test('rules in words are run in their order', () => {
  assert.deepEqual(run('square, then subtract 5', 3, 3), [3, 4, 11]);
  assert.deepEqual(run('subtract 5, then square', 3, 3), [3, 4, 1]);
  assert.deepEqual(run('add 1, add 2, add 3', 4, 4), [4, 5, 7, 10]);
  assert.deepEqual(run('multiply by [[1/2]], then add 10', 16, 3), [16, 18, 19]);
  assert.deepEqual(run('power 4, then subtract 15', -2, 2), [-2, 1]);
  assert.throws(() => run('jump 4', 1, 2));
  const q = {
    q: 'The first term is −3. The rule is: add 1, then square. Go on.',
    parts: ['', 4, 25],
  };
  assert.deepEqual(ruled(q), [4, 25]);
});
test('the kind of a sequence and its nth term', () => {
  assert.equal(kind([20, 17.5, 15]), 'linear');
  assert.equal(kind([5, 8, 13, 20]), 'quadratic');
  assert.equal(kind([2, 4, 8, 16]), 'neither');
  assert.deepEqual(numbers('2[[1/2]], −1[[1/4]], −3'), [2.5, -1.25, -3]);
  assert.ok(fits('22 − 3*n*', [19, 16, 13]));
  assert.ok(!fits('*n*² + 5', [5, 8, 13]));
  const q = {
    q: 'The *n*th term is 7 − 5*n*. Find these terms.',
    parts: ['1st: ', 2, '10th: ', -43],
  };
  assert.deepEqual(termsOf(q), [2, -43]);
});
test('function machines', () => {
  assert.equal(machine(['× 2', 'square'], -5), 100);
  const pic = ['machine', { ops: ['cube', '+ 4'] }];
  assert.deepEqual(outputs({ pic, parts: ['*x* = −2:  *y* = ', -4] }), [-4]);
});
