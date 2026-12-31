// The lab "Estimating with decimals": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** The right tile of each move is the next line, and there is only one. */
const oneWay = (t) => {
  assert.equal(t.lines.length, t.moves.length + 1);
  t.moves.forEach((tiles, i) =>
    assert.deepEqual(
      tiles.filter((x) => x[1] === '').map((x) => x[0]),
      [t.lines[i + 1]],
    ),
  );
};
/** Every line "a = b" of the answer is true. */
const lines = (q) => {
  const want = slotsOf(q);
  let i = 0;
  const text = q.parts.map((p) => (typeof p === 'number' ? want[i++] : p)).join('');
  for (const l of text.split('\n')) {
    const [a, b] = l.split(' = ');
    assert.ok(near(calc(a), calc(b)), l);
  }
  return want;
};
const holds = (o) => {
  const [a, sign, b] = o.split(/ ([<>=]) /);
  const [x, y] = [calc(a), calc(b)];
  return sign === '=' ? near(x, y) : sign === '<' ? x < y : x > y;
};

const hand = {
  'work 1': lines,
  'work 2': lines,
  'work 3': lines,
  'practice 1': '30',
  'practice 2': '400',
  'practice 3': (q) => {
    assert.ok(near(slotsOf(q)[0], 6.2 * 0.53));
    return slotsOf(q);
  },
  'practice 4': '80',
  'practice 5': holds,
  'practice 6': lines,
  'practice 7': lines,
  'practice 8': '13.175',
  'practice 9': (q) => {
    const [top, below, all] = slotsOf(q);
    assert.ok(near(top, 48 * 0.5) && near(below, 0.04 * 3) && near(all, top / below));
    return [top, below, all];
  },
  'practice 10': (o) => near(calc(o), 0.15),
  'practice 11': (q) => {
    const [d, r] = slotsOf(q);
    assert.ok(near(3.1 * d, 2.48) && near(2 * r, d));
    return [d, r];
  },
  'practice 12': holds,
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.round) {
    oneWay(t);
    const [exact, ...rest] = t.lines.map((l) => calc(l));
    assert.ok(rest.every((v) => near(v, rest[0])));
    // The estimate is close: less than a tenth away.
    assert.ok(Math.abs(rest[0] / exact - 1) < 0.1, t.q);
  }
  for (const t of data.point) assert.ok(t.q.includes(`${t.a} × ${t.b}`), t.q);
  assert.equal(34 * 26, 884);
  // The best estimate is the nearest of the three.
  const nearest = (q, exact) => {
    const far = q.options.map((o) => Math.abs(Math.log(Number(o) / exact)));
    assert.equal(far.indexOf(Math.min(...far)), q.a, q.q);
  };
  nearest(data.practice[0], 0.48 * 61);
  nearest(data.practice[1], 7.9 / 0.021);
  nearest(data.practice[3], 50.4 / 0.63);
  nearest(data.practice[7], 0.31 * 42.5);
  assert.ok(near(0.31 * 42.5, 13.175) && near(50.4 / 0.63, 80));
});
