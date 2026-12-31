// The lab "Scatter graphs": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The least sum of squares that any line can have. */
const best = (points) => {
  const [mx, my] = [0, 1].map((k) => sum(points.map((p) => p[k])) / points.length);
  const m =
    sum(points.map(([x, y]) => (x - mx) * (y - my))) / sum(points.map(([x]) => (x - mx) ** 2));
  return { m, off: sum(points.map(([x, y]) => (y - my - m * (x - mx)) ** 2)) };
};
const at = (o, x) => o.line[0] + ((o.line[1] - o.line[0]) * (x - o.from)) / (o.to - o.from);
const slope = (q) => Math.sign(best(q.pic[1].dots).m);

const hand = {
  'read 1': (q) => [at(q.pic[1], 10)],
  'practice 2': (q) => [at(q.pic[1], 15)],
  'practice 3': (q) => {
    const { line, from, to } = q.pic[1];
    return [from + ((12 - line[0]) * (to - from)) / (line[1] - line[0])];
  },
  'practice 6': (q) => [q.pic[1].dots.filter(([x, y]) => x + y <= 20).length],
  'practice 7': (q) => q.pic[1].map((r) => sum(r.slice(1)) / 5),
  'practice 9': (q) => [(q.pic[1].line[1] - q.pic[1].line[0]) / 5, q.pic[1].line[0]],
  // The choices in words, read and decided one by one.
  'read 2': 'Weak positive',
  'read 3': 'None',
  'practice 1': 'Strong negative',
  'practice 4': 'Negative',
  'practice 5': 'The rain changes both',
  'practice 8': '(3, 40)',
  'practice 10': 'No, 60 is far outside the data',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.fits) {
    const { dots, out, from, to, max } = t.chart;
    const points = dots.filter((_, i) => i !== out);
    const off = ([a, b]) =>
      sum(points.map(([x, y]) => (y - a - ((b - a) * (x - from)) / (to - from)) ** 2));
    assert.ok(off(t.start) > t.fit, 'it does not start finished');
    // The ends move in steps: some place fits, and every place that fits has points on both sides.
    const good = [];
    for (let a = t.start[0] % t.by; a <= max; a += t.by)
      for (let b = t.start[1] % t.by; b <= max; b += t.by)
        if (off([a, b]) <= t.fit) good.push([a, b]);
    assert.ok(good.length > 0, t.q);
    for (const line of good) {
      const above = points.filter(([x, y]) => y > at({ line, from, to }, x) + 1e-9).length;
      assert.ok(above >= 3 && above <= points.length - 3, `${t.q} ${line}: ${above} above`);
    }
  }
  assert.ok(best(data.fits[0].chart.dots).m > 0);
  assert.ok(best(data.fits[1].chart.dots).m < 0);
  // Strong: the line takes away nearly all of the spread. Weak: only a part of it.
  const taken = (q) => {
    const ys = q.pic[1].dots.map((p) => p[1]);
    return 1 - best(q.pic[1].dots).off / sum(ys.map((y) => (y - sum(ys) / ys.length) ** 2));
  };
  assert.equal(slope(data.read[1]), 1);
  assert.ok(taken(data.read[1]) > 0.15 && taken(data.read[1]) < 0.4);
  assert.ok(taken(data.practice[0]) > 0.9);
  assert.equal(slope(data.practice[0]), -1);
  // No line does much better than a flat one.
  const loose = data.read[2].pic[1].dots;
  const flat = sum(loose.map(([, y]) => (y - sum(loose.map((p) => p[1])) / loose.length) ** 2));
  assert.ok(best(loose).off > 0.9 * flat, 'no correlation');
  for (const q of [data.read[0], data.practice[1], data.practice[2], data.practice[8]]) {
    const o = q.pic[1];
    const off = sum(o.dots.map(([x, y]) => (y - at(o, x)) ** 2));
    assert.ok(off <= 1.6 * best(o.dots).off, `${q.q}: the line fits`);
    if (o.cross) assert.ok(Math.abs(at(o, o.cross[0]) - o.cross[1]) < 1e-9);
  }
  // Without the strange flat the others lie close to a line.
  const flats = data.practice[7].pic[1].dots;
  const without = (i) => best(flats.filter((_, k) => k !== i)).off;
  assert.equal(
    flats.findIndex(([x, y]) => x === 3 && y === 40),
    flats.map((_, i) => without(i)).indexOf(Math.min(...flats.map((_, i) => without(i)))),
  );
});
