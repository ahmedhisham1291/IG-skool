// Every number in the Surface area of a triangular prism lesson, worked out here and checked against
// what the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  // An isosceles prism: base b, height h, sloping sides e, l long. A right-angled one: sides p, q, e.
  const iso = (b, h, l) => {
    const e = Math.hypot(b / 2, h);
    const end = r(0.5 * b * h);
    const v = {
      b,
      h,
      e,
      l,
      end,
      ends: 2 * end,
      base: r(b * l),
      side: r(e * l),
      sides: r(2 * e * l),
    };
    return { ...v, total: r(v.ends + v.base + v.sides) };
  };
  const right = (p, q, l) => {
    const e = Math.hypot(p, q);
    const end = r(0.5 * p * q);
    const rects = [p * l, q * l, e * l];
    const sum = rects.reduce((a, v) => a + v, 0);
    return { p, q, e, l, end, ends: 2 * end, rects, sum, total: 2 * end + sum };
  };
  const box = iso(16, 15, 20);
  const sheet = 1200;
  const short = box.total - sheet;
  const missed = box.total - box.end; // one end forgotten
  const noHalf = box.b * box.h;
  const cheese = right(12, 16, 5);
  const tent = iso(3, 2, 4);
  tent.fabric = tent.ends + tent.sides;
  const partA = { side: 9, l: 14, area: 9 * 14 };
  const partB = { b: 14, h: 5, end: 0.5 * 14 * 5 };
  partB.ends = 2 * partB.end;
  const partC = right(10, 24, 3);

  if (box.e !== 17 || box.end !== 120 || box.ends !== 240) fail('ends 2 x 120 = 240');
  if (box.base !== 320 || box.side !== 340 || box.sides !== 680) fail('320, 2 x 340 = 680');
  if (box.total !== 1240 || short !== 40 || missed !== 1120) fail('1240, 40 short, 1120');
  if (noHalf !== 240) fail('16 x 15 = 240');
  if (cheese.e !== 20 || cheese.end !== 96 || cheese.ends !== 192) fail('2 x 96 = 192');
  if (cheese.rects.join() !== '60,80,100' || cheese.total !== 432) fail('192 + 240 = 432');
  if (tent.e !== 2.5 || tent.ends !== 6 || tent.sides !== 20 || tent.fabric !== 26) fail('26 m2');
  if (partA.area !== 126) fail('9 x 14 = 126');
  if (partB.end !== 35 || partB.ends !== 70) fail('2 x 35 = 70');
  if (partC.e !== 26 || partC.ends !== 240 || partC.rects.join() !== '30,72,78') fail('30, 72, 78');
  if (partC.sum !== 180 || partC.total !== 420) fail('240 + 180 = 420');
  root.D = { box, sheet, short, missed, noHalf, cheese, tent, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
