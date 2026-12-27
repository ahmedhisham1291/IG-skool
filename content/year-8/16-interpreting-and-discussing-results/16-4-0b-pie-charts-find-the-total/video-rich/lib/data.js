// Every number in the lesson "Pie charts: find the total", worked out here and checked against what the
// voice says. The page stops if any result differs. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  // How many copies of a sector fill the circle, and the total it leads to.
  const fits = (deg) => 360 / deg;
  const total = (deg, n) => fits(deg) * n;
  const count = (deg, all) => (deg * all) / 360;
  // Pizza day: cheese, chicken, vegetables.
  const pizza = { total: 60, angles: [72, 120, 168] };
  eq(
    [fits(72), total(72, 12), 360 / pizza.total],
    [5, 60, 6],
    'five copies, 60 pizzas, 6 degrees each',
  );
  eq(
    pizza.angles.map((a) => count(a, 60)),
    [12, 20, 28],
    'the table',
  );
  eq([sum(pizza.angles), 12 + 20 + 28], [360, 60], 'the check');
  // Juice in two years: 40 students in both.
  const y8 = { total: 240, angles: [60, 300] };
  const y9 = { total: 120, angles: [120, 240] };
  eq([fits(60), total(60, 40), fits(120), total(120, 40)], [6, 240, 3, 120], 'the same number');
  eq([count(60, y8.total), count(120, y9.total)], [40, 40], 'forty and forty');
  // Two shops: 30 and 20 people drink juice.
  const shopA = { total: 90, angles: [120, 240] };
  const shopB = { total: 120, angles: [60, 300] };
  eq([total(120, 30), total(60, 20), 2 * total(120, 30)], [90, 120, 180], 'the two shops');
  // Percentages of 80 students, then the questions.
  const pct = { total: 80, parts: [25, 40, 35] };
  eq([sum(pct.parts), (25 * pct.total) / 100], [100, 20], '25% of 80');
  eq([fits(45), total(45, 15), fits(90), total(90, 15)], [8, 120, 4, 60], 'the two chess clubs');
  eq([(10 * 200) / 100, (30 * 200) / 100], [20, 60], '30% of 200');
  root.D = { pizza, y8, y9, shopA, shopB, pct, fits, total, count };
})(typeof window !== 'undefined' ? window : globalThis);
