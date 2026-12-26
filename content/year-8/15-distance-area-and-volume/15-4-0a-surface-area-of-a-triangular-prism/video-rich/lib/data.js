// Every number in the lesson Surface area of a triangular prism, worked out here and checked against
// what the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  // A prism on its base b, l long. eL, eR: the other two sides of the triangle; top: where its top stands.
  // The faces by letter: A the base, B the left side, C the right side, D and E the ends.
  const prism = (b, h, l, eL, eR, top) => {
    if (Math.hypot(top, h) !== eL || Math.hypot(b - top, h) !== eR) fail(`sides of ${b}, ${h}`);
    const q = { b, h, l, eL, eR, e: eR, top, A: b * l, B: eL * l, C: eR * l, D: (b * h) / 2 };
    q.E = q.D;
    q.total = q.A + q.B + q.C + q.D + q.E;
    return q;
  };
  const box = prism(16, 15, 20, 17, 17, 8); // the present
  const sheet = 1200;
  const missed = box.A + box.B + box.C + box.D; // without the end at the back
  const short = box.total - sheet;
  const cheese = prism(16, 12, 5, 12, 20, 0);
  const cube = { edge: 8, face: 64, total: 6 * 64 };
  const partA = prism(14, 24, 10, 25, 25, 7);
  const partB = prism(15, 8, 10, 8, 17, 0);
  const cubeB = { edge: 9, face: 81, total: 6 * 81 };
  const cereal = { b: 7, h: 11, l: 4 }; // a cuboid, no numbers shown

  if (box.A !== 320 || box.B !== 340 || box.C !== 340 || box.D !== 120) fail('320, 340, 340, 120');
  if (box.total !== 1240 || missed !== 1120 || short !== 40) fail('1240, 1120, 40');
  if ([cheese.A, cheese.B, cheese.C, cheese.D, cheese.total].join() !== '80,60,100,96,432')
    fail('the cheese: 432');
  if (cube.edge ** 2 !== cube.face || cube.total !== 384 || !(cheese.total > cube.total))
    fail('384');
  if ([partA.A, partA.B, partA.D, partA.total].join() !== '140,250,168,976') fail('976');
  if ([partB.A, partB.B, partB.C, partB.D, partB.total].join() !== '150,80,170,60,520') fail('520');
  if (cubeB.edge ** 2 !== cubeB.face || cubeB.total !== 486 || !(partB.total > cubeB.total))
    fail('486');
  root.D = { box, sheet, missed, short, cheese, cube, partA, partB, cubeB, cereal };
})(typeof window !== 'undefined' ? window : globalThis);
