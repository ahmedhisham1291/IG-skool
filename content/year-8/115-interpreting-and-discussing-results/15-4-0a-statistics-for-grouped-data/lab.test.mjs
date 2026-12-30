// The lab "Statistics for grouped data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, numbers, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The rows of a table without its head: [[from, to], numbers]. */
const rows = (q) => q.pic[1].slice(1).map((r) => [numbers(r[0]), r.slice(1)]);
const middle = ([a, b]) => (a + b) / 2;
/** Total of midpoint × frequency, by the people: how = 0 the lower end, 0.5 the middle, 1 the end. */
const guess = (edges, f, how = 0.5) =>
  Number(
    (sum(f.map((n, i) => n * (edges[i] + how * (edges[i + 1] - edges[i])))) / sum(f)).toFixed(6),
  );
/** The class with the middle person, counted one by one. */
const middleClass = (q) => {
  const people = rows(q).flatMap(([, [n]], i) => Array(n).fill(i));
  const h = (people.length - 1) / 2;
  assert.equal(people[Math.floor(h)], people[Math.ceil(h)]);
  return q.pic[1][people[Math.ceil(h)] + 1][0];
};

const hand = {
  'work 1': (q) => rows(q).map(([, [m, n]]) => m * n),
  'work 2': (q) => [sum(rows(q).map(([, [m, n]]) => m * n)) / sum(rows(q).map((r) => r[1][1]))],
  'work 3': (q) => [rows(q).at(-1)[0][1] - rows(q)[0][0][0]],
  'practice 4': (q) =>
    [0, 1].map((k) =>
      guess(
        [20, 30, 40, 50],
        rows(q).map((r) => r[1][k]),
      ),
    ),
  'practice 6': [middle([5, 9]), middle([10, 14]), middle([15, 19])],
  'practice 9': (q) => [guess(q.pic[1].edges, q.pic[1].v)],
  'practice 10': [Number((1140 / 36).toFixed(1))],
  // The choices in words, read and decided one by one.
  'practice 1': '20 ≤ t < 30',
  'practice 2': '20 ≤ t < 30',
  'practice 3': '240 ≤ h < 260',
  'practice 5': 'The frequencies are missing',
  'practice 7': 'The midpoint is not the exact value of each person',
  'practice 8': 'Table A',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const q of [...data.work, data.practice[4]])
    for (const [ends, [m]] of rows(q)) assert.equal(middle(ends), m);
  for (const t of data.places) {
    const [low, mid, high] = [0, 0.5, 1].map((how) => guess(t.edges, t.f, how));
    for (const v of [low, high]) assert.ok(t.ok.includes(String(v)), `${t.ok}: ${v}`);
    assert.ok(low < mid && mid < high);
  }
  assert.equal(guess([0, 10, 20, 30], [2, 5, 3]), 16);
  const [modal, odd, even, , wrong] = data.practice;
  const most = rows(modal).map((r) => r[1][0]);
  assert.equal(modal.options[modal.a], modal.pic[1][most.indexOf(Math.max(...most)) + 1][0]);
  assert.equal(sum(rows(odd).map((r) => r[1][0])), 31);
  assert.equal(sum(rows(even).map((r) => r[1][0])), 20);
  for (const q of [odd, even]) assert.equal(q.options[q.a], middleClass(q));
  assert.equal(
    guess(
      [0, 10, 20, 30],
      rows(wrong).map((r) => r[1][1]),
    ),
    21.5,
  );
  assert.equal(sum(data.practice[8].pic[1].v), 20);
});
