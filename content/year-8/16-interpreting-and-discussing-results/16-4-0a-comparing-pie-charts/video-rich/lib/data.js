// Every number in the lesson "Pie charts: proportion and number", worked out here and checked against
// what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // The fraction of the circle, in its simplest form, and the number a sector stands for.
  const part = (deg) => [deg / gcd(deg, 360), 360 / gcd(deg, 360)];
  const count = (deg, total) => (deg * total) / 360;
  const numbers = (c) => c.angles.map((a) => count(a, c.total));
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  // The votes: beach, museum, lake.
  const y8 = { total: 240, angles: [120, 150, 90] };
  const y9 = { total: 160, angles: [135, 135, 90] };
  eq(
    [numbers(y8), numbers(y9)],
    [
      [80, 100, 60],
      [60, 60, 40],
    ],
    'the votes',
  );
  eq(
    [part(120), part(135)],
    [
      [1, 3],
      [3, 8],
    ],
    'the beach sectors',
  );
  eq([y9.total / 8, y8.angles[0] < y9.angles[0], 80 > 60], [20, true, true], 'one eighth');
  // Mohamed's money, in pounds a month: saves, food, games.
  const last = { total: 240, angles: [60, 180, 120] };
  const now = { total: 360, angles: [120, 120, 120] };
  eq(
    [numbers(last), numbers(now)],
    [
      [40, 120, 80],
      [120, 120, 120],
    ],
    'the money',
  );
  eq(
    [part(60), part(120), part(180)],
    [
      [1, 6],
      [1, 3],
      [1, 2],
    ],
    'the money sectors',
  );
  eq([now.angles[0] / last.angles[0], numbers(now)[0] / numbers(last)[0]], [2, 3], 'x 2 and x 3');
  // The lake sectors have the same angle.
  eq([y8.angles[2], y9.angles[2], part(90)], [90, 90, [1, 4]], 'the lake sectors');
  // Two sports clubs: padel, everything else.
  const p = { total: 180, angles: [140, 220] };
  const q = { total: 270, angles: [100, 260] };
  eq([numbers(p)[0], numbers(q)[0]], [70, 75], 'padel players');
  for (const c of [y8, y9, last, now, p, q]) eq(sum(c.angles), 360, 'a full circle');
  root.D = { y8, y9, last, now, p, q, part, count, numbers };
})(typeof window !== 'undefined' ? window : globalThis);
