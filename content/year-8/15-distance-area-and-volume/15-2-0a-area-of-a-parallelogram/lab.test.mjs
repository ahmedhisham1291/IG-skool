// The lab "Area of a parallelogram" (one topic: base times perpendicular height, and why).
//   node --test content/year-8/15-distance-area-and-volume/15-2-0a-area-of-a-parallelogram/lab.test.mjs
// Fails when the lab breaks a lab rule or when any number of a step, an order or free play is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const pack = JSON.parse(readFileSync(new URL('./pack.json', import.meta.url), 'utf8'));
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const { cut, lean, stick, orders, free, estimate } = data;
const order = Object.fromEntries(orders.map((o) => [o.id, o]));

// The lab's own function, so that a shape is measured the way it is drawn.
const leanOf = new Function(
  `${/function leanOf\([\s\S]*?\n        \}/.exec(html)[0]} return leanOf;`,
)();
const close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-9, `${why}: ${a} is not ${b}`);
/** The area measured from the corners, not from the formula. */
function measured(b, h, k) {
  const p = [
    [0, 0],
    [b, 0],
    [b + k, h],
    [k, h],
  ];
  const twice = p.reduce((sum, [x, y], i) => {
    const [u, v] = p[(i + 1) % 4];
    return sum + x * v - u * y;
  }, 0);
  return Math.abs(twice) / 2;
}
/** The paint covers amount ÷ base upwards: exactly the height only for the right order. */
const covers = (amount, b) => amount / b;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 200 * 1024, `${html.length} bytes`);
  assert.match(html, /<html lang="en">/);
});

test('step 1 is the shape of the video: 10 by 3, sloping side 5, 6 pots and 4 spare', () => {
  assert.deepEqual([cut.b, cut.h, cut.s, leanOf(cut)], [10, 3, 5, 4]);
  assert.equal(measured(cut.b, cut.h, 4), 30);
  assert.equal(30 / cut.pot, 6);
  assert.equal(cut.ordered - 6, 4);
  assert.equal((cut.b * cut.s) / cut.pot, cut.ordered, 'ten pots come from the sloping side');
  assert.equal(cut.b / cut.pot, 2, 'a pot paints half a row');
});

test('step 2: every lean keeps the area, and no two leans have the same sloping side', () => {
  const sides = new Set();
  for (let k = lean.min; k <= lean.max; k += 1) {
    assert.equal(measured(lean.b, lean.h, k), 30);
    if (k >= 0) sides.add(Math.round(Math.hypot(k, lean.h) * 10) / 10);
  }
  assert.equal(sides.size, lean.max + 1);
  assert.ok(lean.min < 0, 'it also leans the other way');
  assert.ok(lean.from > 0 && lean.from < lean.max);
});

test('step 3: only the upright stick gives the area, and it stops only at exact tenths', () => {
  assert.equal(leanOf(stick), 3);
  assert.equal(measured(stick.b, stick.h, 3), 36);
  assert.deepEqual(
    [stick.tiltedLeft, stick.tiltedRight],
    [
      [4.5, 4.1],
      [4.1, 4.5, stick.s],
    ],
  );
  for (const length of [...stick.tiltedLeft, ...stick.tiltedRight]) {
    assert.ok(length > stick.h, `${length} is tilted`);
    assert.equal(Number(length.toFixed(1)), length);
    assert.ok(stick.b * length > 36, `${length} spills`);
  }
});

// The lab's own functions for a number on the screen, read from the page.
const shown = new Function(
  `${['round', 'near', 'sq', 'calc'].map((f) => new RegExp(`function ${f}\\([\\s\\S]*?\\n        \\}`).exec(html)[0]).join('\n')}
  return { sq, calc };`,
)();
/** A product of decimals worked out in whole numbers, so that no rounding can hide in it. */
function exact(...factors) {
  let units = 1n;
  let places = 0;
  for (const f of factors.map(String)) {
    const [whole, part = ''] = f.split('.');
    units *= BigInt(whole + part);
    places += part.length;
  }
  return Number(units) / 10 ** places;
}

test('every displayed product is the product of the displayed factors', () => {
  const same = (text, ...factors) =>
    assert.equal(Number.parseFloat(text), exact(...factors), `${factors.join(' x ')}: ${text}`);
  const lengths = ([lo, hi]) =>
    Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).flatMap((v) =>
      estimate.tenths.flatMap((d) => [
        Number((v + d / 10).toFixed(1)),
        Number((v - d / 10).toFixed(1)),
      ]),
    );
  for (const length of [stick.h, ...stick.tiltedLeft, ...stick.tiltedRight])
    same(shown.calc(stick.b * length), stick.b, length);
  assert.equal(shown.calc(9 * 4.5), 40.5);
  assert.equal(shown.calc(shown.calc(9 * 4.5) - 36), 4.5);
  for (const o of [cut, order.banner, order.badge, order.double])
    same(shown.sq(o.b * o.h, 'm'), o.b, o.h);
  const whole = ([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const pairs = [
    ...whole(free.b).flatMap((b) => whole(free.h).map((h) => [b, h, free.more])),
    ...lengths(estimate.b).flatMap((b) =>
      lengths(estimate.h).map((h) => [b, h, [estimate.more, estimate.more]]),
    ),
  ];
  for (const [b, h, more] of pairs) {
    same(shown.calc(b * h), b, h);
    same(shown.calc((b * h) / 2), 0.5, b, h);
    for (const m of whole(more)) same(shown.calc(b * (Math.round(h) + m)), b, Math.round(h) + m);
  }
  // Nothing on the screen puts "about" in front of a product.
  assert.doesNotMatch(html, /' = ',?[^;]{0,60}'about/);
});

test('the orders: the drawing and the formula agree, and each answer is the expected one', () => {
  const answers = { banner: 44, badge: 22 };
  for (const [id, answer] of Object.entries(answers)) {
    const o = order[id];
    close(measured(o.b, o.h, leanOf(o)), answer, id);
    assert.equal(leanOf(o) < 0, id === 'banner', `${id}: only the banner leans left`);
    close(o.b * o.h, answer, id);
    close(covers(answer, o.b), o.h, `${id} is painted to the edge`);
    assert.ok(o.s > o.h, `${id}: a sloping side is longer than the height`);
    // Each mistake with its own reason gives its own number.
    const wrong = [
      o.b * o.s,
      answer / 2,
      2 * (o.b + o.s),
      o.b + o.h,
      ...(o.mm ? [o.b * o.mm] : []),
    ];
    assert.equal(new Set([answer, ...wrong]).size, wrong.length + 1, id);
  }
  assert.equal(order.badge.mm, order.badge.h * 10);
  assert.equal(order.badge.b * order.badge.mm, 220);
});

test('the track: one whole base uses the paint exactly', () => {
  const { area, h, max } = order.track;
  const bases = Array.from({ length: max - 5 }, (_, i) => i + 6);
  assert.deepEqual(
    bases.filter((b) => covers(area, b) === h),
    [17],
  );
  assert.equal(17 * h, area);
});

test('the sticker: the units must match before dividing', () => {
  const { area, h, cm, s, unit } = order.sticker;
  assert.deepEqual([unit, cm * 10], ['mm', h]);
  assert.equal(area / h, 35);
  assert.equal(35 * h, area);
  assert.equal(area / cm, 350, 'the answer without changing the units');
  assert.equal(Math.sqrt(s * s - h * h), 15);
});

test('double: four small tiles fill a shape twice as long and twice as high', () => {
  const { b, h, lean: k } = order.double;
  assert.equal(measured(2 * b, 2 * h, 2 * k), 4 * measured(b, h, k));
  assert.equal(measured(b, h, k), 10);
});

test('free play: every shape is clean, fits the drawing, and each way gives another number', () => {
  let shapes = 0;
  for (let b = free.b[0]; b <= free.b[1]; b += 1)
    for (let h = free.h[0]; h <= free.h[1]; h += 1)
      for (let more = free.more[0]; more <= free.more[1]; more += 1) {
        const s = h + more;
        const k = Math.sqrt(s * s - h * h);
        const right = b * h;
        close(measured(b, h, k), right, `${b} by ${h}`);
        const ways = [right, b * s, right / 2, b + h];
        assert.equal(new Set(ways).size, 4, `${b} by ${h}, sloping side ${s}`);
        for (const v of ways) assert.equal(v * 2, Math.round(v * 2), 'at most a half');
        // 18.3 units a metre from x = 16, base line at y = 160 (PLACE.free): the overflow fits too.
        assert.ok(16 + 18.3 * (b + (k * s) / h) <= 360, `${b}, ${h}, ${s} is too wide`);
        assert.ok(160 - 18.3 * s >= 6, `${s} is too high`);
        shapes += 1;
      }
  assert.equal(shapes, 40);
});

test('estimates: every shape rounds to whole metres, and only the right order is close', () => {
  const lengths = ([lo, hi]) =>
    Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).flatMap((v) =>
      estimate.tenths.flatMap((d) => [v + d / 10, v - d / 10]).map((x) => [v, x]),
    );
  for (const [B, b] of lengths(estimate.b))
    for (const [H, h] of lengths(estimate.h)) {
      assert.equal(Number(b.toPrecision(1)), B);
      assert.equal(Number(h.toPrecision(1)), H);
      const s = H + estimate.more;
      const guess = B * H;
      const off = (v) => Math.abs(v - guess) / guess;
      const name = `${b} by ${h}`;
      assert.ok(off(b * h) < 0.16, `${name}: the right order is close to the estimate`);
      for (const v of [b * s, (b * h) / 2, b + h])
        assert.ok(off(v) > 0.25, `${name}: ${v} is not close to ${guess}`);
      const k = Math.sqrt(s * s - h * h);
      assert.ok(16 + 19 * (b + (k * s) / h) <= 360, `${name} is too wide`);
      assert.ok(150 - 19 * s >= 6, `${name} is too high`);
    }
});

test('the lab uses its own numbers, not those of the quiz or the exam', () => {
  const stems = pack.questions.map((q) => q.stem_md.replaceAll('$', ''));
  for (const o of orders.filter((x) => x.kind === 'area')) {
    const height = o.mm ? `${o.mm} mm` : `${o.h} ${o.unit}`;
    const same = stems.filter(
      (t) => t.includes(`base ${o.b} ${o.unit}`) && t.includes(`height ${height}`),
    );
    assert.deepEqual(same, [], o.id);
  }
  for (const o of [order.track, order.sticker])
    assert.ok(!stems.some((t) => t.includes(`area of ${o.area} `)), o.id);
});

test('the lab reports progress over its three steps and its orders', () => {
  assert.equal(orders.length, 5);
  assert.match(html, /var TOTAL = STEPS\.length \+ DATA\.orders\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
