// The lab "Recap: Making calculations easier": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asNumber,
  equal,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const SUM = (q) => asNumber(q.eq);
const round = (x) => Math.round(x * 1e6) / 1e6;

const hand = {
  'work 1': [round(5.4 / 9), round((5.4 / 9) * 7)],
  'work 2': [...asFraction('(1[[2/3]])^{2}'), round(0.9 / 9), round(0.9 * (5 / 3) ** 2)],
  'practice 1': [...asFraction('1.75'), 1.75 * 20],
  'practice 2': SUM,
  'practice 3': SUM,
  'practice 4': '[[1/3]]',
  'practice 5': SUM,
  'practice 6': SUM,
  'practice 7': '[[6/5]]',
  'practice 8': SUM,
  'practice 9': [21 / 0.75],
  'practice 10': (q) => asFraction(q.eq),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    for (const side of t.end.split(' = ')) equal(t.lines[0].eq, side);
  }
  for (const t of data.part) assert.ok(Number.isInteger(t.of * t.dec) && t.q.includes(t.of), t.q);
  for (const t of data.way) assert.ok(t.ways[t.best] && t.no, t.q);
  equal('0.25 × [[4/3]]', '[[1/3]]');
  equal('1.2', '[[6/5]]');
  equal('3.5 × 16', '56');
  equal('0.5 × [[2/9]]', '[[1/9]]');
});
