// Every number in the lesson Shaded areas in terms of pi, worked out here and checked against what
// the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const PI = Math.PI;
  const dp = (n, d = 1) => n.toFixed(d);
  // A tile: a square with a circle of radius r that touches its sides. Square - circle = k(4 - pi).
  const tile = (r) => ({ r, side: 2 * r, square: 4 * r * r, k: r * r });
  // The gate: a triangle in a semicircle of radius r. Semicircle - triangle = k(pi - 2).
  const gate = (r) => ({ r, base: 2 * r, sq: r * r, k: (r * r) / 2, tri: (2 * r * r) / 2 });
  const one = tile(7);
  const sizes = [tile(2), tile(9), tile(20)];
  const big = { ...tile(30), area: dp(900 * (4 - PI)) };
  const small = gate(4),
    wide = gate(14);
  const slip = { side: 7, square: 49 };
  const partA = tile(8);
  const partB = gate(18);
  const partC = { ...tile(11), area: dp(121 * (4 - PI)) };

  const same = (name, got, want) => got.join() === want || fail(`${name}: ${got.join()}`);
  const isTile = (q) =>
    q.side ** 2 === q.square && Math.abs(q.square - PI * q.r ** 2 - q.k * (4 - PI)) < 1e-9;
  const isGate = (q) =>
    (q.base * q.r) / 2 === q.tri && Math.abs((PI * q.r ** 2) / 2 - q.tri - q.k * (PI - 2)) < 1e-9;
  if (![one, ...sizes, big, partA, partC].every(isTile)) fail('a tile');
  if (![small, wide, partB].every(isGate)) fail('a gate');
  same('7', [one.side, one.square, one.k, 4 * one.k], '14,196,49,196');
  same(
    '2, 9, 20',
    sizes.flatMap((q) => [q.side, q.square, q.k]),
    '4,16,4,18,324,81,40,1600,400',
  );
  same('30', [big.k, big.area], '900,772.6');
  same('4', [small.sq, small.k, small.base, small.tri], '16,8,8,16');
  same('14', [wide.sq, wide.k], '196,98');
  if (slip.square - PI * one.k >= 0) fail('the slip is less than zero');
  same('a', [partA.side, partA.square, partA.k], '16,256,64');
  same('b', [partB.k, partB.base, partB.tri], '162,36,324');
  same('c', [partC.k, partC.area], '121,103.9');
  root.D = { one, sizes, big, small, wide, slip, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
