// The lab "Term-to-term rules": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The first terms of a sequence: a first term and what happens to get the next one. */
const terms = (first, next, many) => {
  const list = [first];
  while (list.length < many) list.push(round(next(list.at(-1))));
  return list;
};
/** The numbers of a sequence as it is written. */
const list = (q) => q.eq.match(/−?[\d.]+/g).map((t) => Number(t.replace('−', '-')));

const hand = {
  'work 3': [3, 3, 4, 5, 1, 4],
  'work 1': terms(9, (x) => x + 8, 4).slice(1),
  'work 2': [45 / 3, 45 / 3 / 3],
  'practice 1': [terms(14, (x) => x + 9, 3)[2]],
  'practice 2': 'Multiply by 4',
  'practice 3': (q) => [list(q).at(-1) - 7],
  'practice 4': [terms(64, (x) => x / 2, 5)[4]],
  'practice 5': [20 - (27 - 20)],
  'practice 6': (q) => [list(q).at(-1) + list(q)[1] - list(q)[0]],
  'practice 7': [terms(1.2, (x) => x + 0.4, 6)[5]],
  'practice 8': [terms(20, (x) => x + 7, 4)[3]],
  'practice 9': [terms(4, (x) => x * 3, 9).filter((x) => x < 100).length],
  'practice 10': (o) => [6 + (6 - 3), 6 * (6 / 3)].includes(Number(o)),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const rules = [(x) => x + 6, (x) => x * 3, (x) => x - 4];
  data.next.forEach((t, i) => {
    assert.deepEqual(t.list, terms(t.list[0], rules[i], t.list.length), t.q);
    assert.equal(t.tries.length, t.list.length - t.show, t.q);
    t.tries.forEach((list, k) =>
      assert.ok(
        list.every(([x, why]) => x !== t.list[t.show + k] && why),
        t.q,
      ),
    );
  });
  // Each sequence of the second step has one kind of rule only.
  const kinds = [(a, b) => b - a, (a, b) => b - a, (a, b) => b / a, (a, b) => b / a];
  for (const [text, group] of data.rule[0].items) {
    const t = text.split(', ').map(Number);
    const steps = t.slice(1).map((x, i) => round(kinds[group](t[i], x)));
    assert.equal(new Set(steps).size, 1, text);
    assert.ok([steps[0] > 0, steps[0] < 0, steps[0] > 1, steps[0] < 1][group], text);
  }
});
