// The lab "Equally likely outcomes": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, upTo } from '../../../../tooling/labs/plain-check.mjs';

const pairs = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const dice = pairs(upTo(6), upTo(6));
const spin = (n) => pairs(upTo(n), ['H', 'T']);

const hand = {
  'count 1': [spin(5).length],
  'count 2': [spin(5).filter(([n, c]) => c === 'H' && n % 2 === 0).length],
  'count 3': [spin(5).filter(([n, c]) => c === 'H' && n !== 4).length],
  'practice 1': () => {
    const count = (t) => dice.filter(([a, b]) => a + b === t).length;
    const best = upTo(12).sort((x, y) => count(y) - count(x))[0];
    return [best, count(best)];
  },
  'practice 2': [dice.filter(([a, b]) => a * b > 20).length],
  'practice 3': [dice.filter(([a, b]) => (a * b) % 2 === 1).length],
  'practice 4': [dice.filter(([a, b]) => Math.abs(a - b) === 2).length],
  'practice 6': [pairs([...'TEN'], [...'NINE']).filter(([a, b]) => a === b).length],
  'practice 9': [
    dice.filter(([a, b]) => a !== 4 && b !== 4).length,
    dice.filter(([a, b]) => (a === 4) !== (b === 4)).length,
  ],
  'practice 10': [dice.filter(([a, b]) => [2, 3, 5, 7, 11].includes(a + b)).length],
  // The choices in words, read and decided one by one.
  'practice 5': 'The totals are not equally likely',
  'practice 7': '[[3/14]]',
  'practice 8': '[[4/9]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every cell of the tables, and the cells to find, are worked out from the two sides.
  const rules = [
    [(a, b) => a + b, (v) => v === 5],
    [(a, b) => a + b, (v) => v.includes('R')],
    [(a, b) => a * b, (v) => v === 4],
  ];
  data.grid.forEach((t, i) => {
    const [make, fits] = rules[i];
    const hit = [];
    t.side.forEach((a, r) =>
      t.top.forEach((b, c) => {
        assert.equal(t.cells[r][c], make(a, b));
        if (fits(make(a, b))) hit.push(`${r}.${c}`);
      }),
    );
    assert.deepEqual(t.hit, hit);
    assert.equal(t.all, t.side.length * t.top.length);
  });
  for (const [k, f] of [
    [0, (a, b) => a + b],
    [1, (a, b) => a * b],
  ]) {
    const [head, ...rows] = data.practice[k].pic[1];
    for (const row of rows) row.slice(1).forEach((v, c) => assert.equal(v, f(row[0], head[c + 1])));
  }
  assert.equal(dice.filter(([a, b]) => a + b === 12).length, 1);
  assert.equal(spin(7).filter(([n, c]) => c === 'T' && n > 4).length / spin(7).length, 3 / 14);
  assert.equal(pairs([...'RYG'], [...'RYG']).filter((p) => !p.includes('R')).length, 4);
});
