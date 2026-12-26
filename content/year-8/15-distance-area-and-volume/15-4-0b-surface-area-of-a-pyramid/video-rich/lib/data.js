// Every number in the Surface area of a pyramid lesson, worked out here and checked against what the
// voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  // A square-based pyramid: base side a, height of a sloping face h.
  const pyr = (a, h) => {
    const base = a * a,
      tri = r(0.5 * a * h);
    return { a, h, base, tri, four: 4 * tri, total: base + 4 * tri };
  };
  const model = { ...pyr(30, 25), up: 20 }; // up: the height straight up, inside
  const bag = { covers: 300, need: model.total / 300 };
  const wrong = { tri: r(0.5 * model.a * model.up) };
  wrong.four = 4 * wrong.tri;
  wrong.total = model.base + wrong.four;
  wrong.bags = wrong.total / bag.covers;
  const glass = pyr(12, 8);
  const puzzle = { a: 8, h: 6.9, tri: r(0.5 * 8 * 6.9) };
  puzzle.total = r(4 * puzzle.tri);
  const partA = pyr(16, 11);
  const partB = pyr(9, 10);
  const partC = { a: 7, total: 189, base: 49 };
  partC.four = partC.total - partC.base;
  partC.tri = partC.four / 4;
  partC.h = partC.tri / (partC.a / 2);

  if (Math.hypot(model.a / 2, model.up) !== model.h) fail('15, 20, 25: a real pyramid');
  if (model.base !== 900 || model.tri !== 375 || model.four !== 1500) fail('900, 4 x 375 = 1500');
  if (model.total !== 2400 || bag.need !== 8) fail('2400, 8 bags');
  if (wrong.tri !== 300 || wrong.total !== 2100 || wrong.bags !== 7) fail('2100, 7 bags');
  if (glass.base !== 144 || glass.tri !== 48 || glass.four !== 192 || glass.total !== 336)
    fail('144 + 192 = 336');
  if (Math.abs((8 * Math.sqrt(3)) / 2 - puzzle.h) > 0.05) fail('equal sides: height about 6.9');
  if (puzzle.tri !== 27.6 || puzzle.total !== 110.4) fail('4 x 27.6 = 110.4');
  if (partA.tri !== 88) fail('8 x 11 = 88');
  if (partB.base !== 81 || partB.tri !== 45 || partB.four !== 180 || partB.total !== 261)
    fail('81 + 180 = 261');
  if (partC.four !== 140 || partC.tri !== 35 || partC.h !== 10) fail('35 = 3.5 h, h = 10');
  if (pyr(partC.a, partC.h).total !== partC.total) fail('check of part c');
  root.D = { model, bag, wrong, glass, puzzle, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
