// Every number of the Equally likely outcomes lesson, counted here box by box and checked against
// what the voice says. The page stops if one differs. Runs in the browser and in Node.
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const same = (got, want, what) =>
    String(got) === String(want) || fail(`${what}: ${got}, the voice says ${want}`);
  const run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  // A tray: one box [col, row] for every outcome.
  const tray = (cols, rows) => {
    const boxes = cols.flatMap((c) => rows.map((r) => [c, r]));
    return {
      cols,
      rows,
      n: boxes.length,
      count: (f) => boxes.filter(([c, r]) => f(c, r)).length,
      list: (f) => boxes.filter(([c, r]) => f(c, r)),
    };
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const low = (a, b) => [a / gcd(a, b), b / gcd(a, b)];

  const coin = tray(run(1, 6), ['H', 'T']);
  const dice = tray(run(1, 6), run(1, 6));
  const times = tray(run(5, 8), run(1, 3));
  const exam = tray(run(1, 5), run(1, 4)); // B along the bottom, A up the side

  const total = (n) => dice.count((a, b) => a + b === n);
  same(coin.n, 12, 'coin and dice');
  same(
    coin.count((d, c) => c === 'H' && d > 4),
    2,
    'head and more than 4',
  );
  same(low(2, 12), '1,6', '2 of 12');
  same(dice.n, 36, 'two dice');
  same(new Set(dice.list(() => true).map(([a, b]) => a + b)).size, 11, 'different totals');
  same(total(12), 1, 'total 12');
  same(total(7), 6, 'total 7');
  same(total(10), 3, 'total 10');
  same(low(3, 36), '1,12', '3 of 36');
  same([total(2), total(3), total(4)], '1,2,3', 'less than 5');
  same(low(6, 36), '1,6', '6 of 36');
  same(
    dice.count((a, b) => a === b),
    6,
    'both the same',
  );
  same(low(2, 36), '1,18', '2 of 36');
  same(
    times.rows.map((r) => times.cols.map((c) => r * c)),
    '5,6,7,8,10,12,14,16,15,18,21,24',
    'products',
  );
  same(
    times
      .list((c, r) => (c * r) % 2)
      .map(([c, r]) => c * r)
      .sort((a, b) => a - b),
    '5,7,15,21',
    'odd products',
  );
  same(low(8, 12), '2,3', '8 of 12');
  same(exam.n, 20, 'exam outcomes');
  same(
    exam.count((b, a) => a === b),
    4,
    'exam same',
  );
  same(
    exam.rows.map((a) => exam.count((b, x) => x === a && a + b > 6)),
    '0,1,2,3',
    'exam, more than 6',
  );
  same(low(4, 20), '1,5', '4 of 20');
  same(low(6, 20), '3,10', '6 of 20');
  same(
    exam.count((b, a) => a !== b),
    16,
    'exam different',
  );
  root.D = { coin, dice, times, exam, total, low };
})(typeof window !== 'undefined' ? window : globalThis);
