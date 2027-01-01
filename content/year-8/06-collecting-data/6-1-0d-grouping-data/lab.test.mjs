// The lab "Grouping data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const row = (q, i) => q.pic[1][i].slice(1).map(Number);
const ends = (name) => name.match(/\d+/g).map(Number);

const hand = {
  'work 1': (q) => [row(q, 1)[0] + row(q, 1)[1], row(q, 1)[1] + row(q, 1)[2]],
  'work 2': [Math.floor(58 / 10) - Math.floor(12 / 10) + 1, Math.floor(58 / 10) * 10],
  'practice 1': '25 ≤ *m* < 30',
  'practice 2': '10 and 20 have two places',
  'practice 3': '3.6 kg has no place',
  'practice 4': [30 - 24],
  'practice 5': [60, 60 + 15],
  'practice 6': [Math.ceil((9.7 - 2) / 2)],
  'practice 7': '10 ≤ *t* < 15',
  'practice 8': 'How many take 10 min or more',
  'practice 9': '5 classes of width 20',
  'practice 10': [[12, 17.9, 18, 20, 24].filter((v) => v >= 18 && v < 24).length],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.tally)
    for (const [what, at, reason] of t.flow) assert.ok(t.rows[at] && reason, what);
  const [times, books] = data.tally;
  for (const [what, at] of times.flow) {
    const t = parseFloat(what);
    const fits = times.rows.filter((r) => t >= ends(r)[0] && t < ends(r)[1]);
    assert.deepEqual(fits, [times.rows[at]], what);
  }
  for (const [what, at] of books.flow) {
    const n = parseFloat(what);
    const fits = books.rows.filter((r) => n >= ends(r)[0] && n <= (ends(r)[1] ?? n));
    assert.deepEqual(fits, [books.rows[at]], what);
  }
  assert.equal(sum(row(data.work[0], 1)), 20);
  const modal = data.practice[6];
  const pupils = row(modal, 1);
  const top = pupils.indexOf(Math.max(...pupils));
  assert.equal(modal.options[modal.a], modal.pic[1][0][top + 1]);
  assert.ok(data.practice[7].ok.includes(`= ${pupils[2] + pupils[3]} pupils`));
});
