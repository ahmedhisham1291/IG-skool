// The lab "Collecting the data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const marks = (q) => q.pic[2];

const hand = {
  'work 1': (q) => [marks(q)[2], sum(marks(q))],
  'work 2': (q) => [(marks(q)[1] * 100) / sum(marks(q))],
  'practice 1': (q) => [marks(q)[0]],
  'practice 2': 'A questionnaire that they fill in',
  'practice 3': 'You can explain a question',
  'practice 4': 'A column for the hand',
  'practice 5': 'Add a row "4 or more"',
  'practice 6': [8 + 11 + 5 + 10],
  'practice 7': 'A tally sheet',
  'practice 8': 'A line for the name',
  'practice 9': [50 - 18 - 23],
  'practice 10': (o) => !/feel/.test(o),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.tally)
    for (const [what, at, reason] of t.flow) assert.ok(t.rows[at] && reason, what);
  const [, helmets] = data.tally;
  for (const [what, at] of helmets.flow) {
    const old = Number(what.match(/\d+/)[0]) >= 12;
    assert.equal(at, (old ? 2 : 0) + (what.includes('no helmet') ? 1 : 0), what);
  }
  for (const t of data.method) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
