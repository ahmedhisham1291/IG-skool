// The lab "Collecting like terms": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { onlyOne, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [8 - 2, 3 + 4],
  'work 2': (t) => same(t, '*xy*') || same(t, '2*xy*'),
  'work 3': [5 + 2, 10],
  'work 4': [2 + 3, 3],
  'practice 2': [7 + 6 - 1],
  'practice 5': [5 + 2, 1 + 3],
  'practice 6': [15 - 9],
  'practice 7': [6 + 2 - 3],
  'practice 10': [1, 2],
  // Choices, proved below or read one by one.
  'practice 1': '6*k*',
  'practice 3': '6*c*^{2}',
  'practice 4': '8*d* + *e* + 3',
  'practice 8': '3*x* + 5 is finished',
  'practice 9': '10*xy*',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.sums) {
    const kinds = [...new Set(t.terms.map((x) => x[0]))];
    const end = kinds
      .map(
        (k) =>
          `(${t.terms.filter((x) => x[0] === k).reduce((n, x) => n + x[1], 0)})${k && ` × ${k}`}`,
      )
      .join(' + ')
      .replaceAll('-', '−');
    const said = t.ok.split(/[:.] ?/).find((s) => /^\d\*[a-z]\* \+ \d+/.test(s));
    assert.ok(same(end, said), `${t.q}: ${said}`);
  }
  assert.ok(same('[[*a*/2]] + [[*a*/5]]', '[[7*a*/10]]'));
  const p = data.practice;
  onlyOne(p[0], '*k* + *k* + *k* + *k* + *k* + *k*');
  onlyOne(p[2], '9*c*^{2} − 3*c*^{2}');
  onlyOne(p[3], '2*d* + 5*e* + 6*d* − 4*e* + 3');
  onlyOne({ ...p[7], options: p[7].options.map((o) => o.replace(' is finished', '')) }, '3*x* + 5');
  onlyOne(p[8], '5*x* × 2*y*');
  assert.ok(same('[[5*b*/6]] − [[*b*/3]]', '[[*b*/2]]'));
});
