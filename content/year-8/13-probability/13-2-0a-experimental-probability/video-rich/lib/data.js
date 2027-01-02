// Every number of the Experimental probability lesson, worked out here and checked against what the
// voice says. The page stops if one differs. Runs in the browser and in Node.
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const same = (got, want, what) =>
    String(got) === String(want) || fail(`${what}: ${got}, the voice says ${want}`);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const dec = (a, b, places = 2) => Number((a / b).toFixed(places));

  // the bottle: the throws (of 200) after which it stood; the first stands, the second falls
  const stood = [
    1, 4, 5, 8, 13, 14, 19, 24, 27, 33, 38, 44, 49, 54, 57, 63, 66, 71, 75, 80, 84, 89, 93, 98, 103,
    108, 112, 117, 121, 126, 130, 135, 139, 144, 148, 153, 157, 162, 166, 171, 175, 180, 184, 189,
    193, 198,
  ];
  const after = (n) => stood.filter((k) => k <= n).length;
  const bottle = [10, 50, 100, 200].map((n) => ({ n, f: after(n), p: after(n) / n }));
  same(
    bottle.map((b) => b.f),
    '4,13,24,46',
    'times standing',
  );
  same(
    bottle.map((b) => b.p),
    '0.4,0.26,0.24,0.23',
    'standing so far',
  );
  const line = Array.from({ length: 200 }, (_, i) => after(i + 1) / (i + 1));

  const dice = [48, 53, 47, 51, 52, 49];
  same(sum(dice), 300, 'dice throws');
  same(dice[1] + dice[3] + dice[5], 153, 'even');
  same(dec(153, 300), 0.51, 'even, experimental');

  const spins = [
    { who: 'Yassir', n: 40, f: 14 },
    { who: 'Mohamed', n: 160, f: 46 },
  ];
  same(sum(spins.map((s) => s.f)), 60, 'reds');
  same(sum(spins.map((s) => s.n)), 200, 'spins');
  same(dec(60, 200), 0.3, 'red, experimental');
  same((1 / 5) * 200, 40, 'reds expected');
  same(dec(104, 200), 0.52, 'heads');

  const reds = { A: 3, B: 2, C: 1 };
  same(dec(128, 400), 0.32, 'exam red');
  same(
    Object.values(reds).map((r) => dec(r, 6)),
    '0.5,0.33,0.17',
    'the three dice',
  );
  const close = Object.keys(reds).sort(
    (a, b) => Math.abs(reds[a] / 6 - 0.32) - Math.abs(reds[b] / 6 - 0.32),
  )[0];
  same(close, 'B', 'the closest dice');
  const five = [52, 47, 71, 31, 49];
  same(sum(five), 250, 'exam spins');
  same(250 / 5, 50, 'expected each');
  root.D = { bottle, line, dice, spins, reds, five };
})(typeof window !== 'undefined' ? window : globalThis);
