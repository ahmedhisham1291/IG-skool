// The lab "Misleading graphs": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'picture 1': [2 ** 2],
  'picture 2': [3 ** 2],
  'practice 1': (q) => [(q.pic[1].v[1] - q.pic[1].min) / (q.pic[1].v[0] - q.pic[1].min)],
  'practice 2': (q) => [q.pic[1].v[1] / q.pic[1].v[0]],
  // The choices in words, read and decided one by one.
  'picture 3': 'Draw two bags of the same size',
  'practice 3': 'The steps are not equal',
  'practice 4': 'Eight years look like one year',
  'practice 5': 'It grew, but not how much',
  'practice 6': 'The one at the front',
  'practice 7': 'Nearly the same number',
  'practice 8': 'No, because a line graph shows changes',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const look = (s) => (data.v[1] - s) / (data.v[0] - s);
  assert.deepEqual(data.chart.v, data.v);
  assert.equal(look(data.tasks[0].start), 3);
  assert.equal(data.tasks[1].start, 0);
  assert.equal(Math.round(look(0) * 10) / 10, 1.1);
});
