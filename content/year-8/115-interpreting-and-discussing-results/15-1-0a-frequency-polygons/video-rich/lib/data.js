// Every number in the Frequency polygons lesson, worked out here and checked against what the
// voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const mid = (a, b) => (a + b) / 2;
  // A grouped set: classes [from, to) with frequencies; points are (midpoint, frequency).
  function grouped(name, letter, start, width, freq) {
    const classes = freq.map((_, i) => [start + i * width, start + (i + 1) * width]);
    const mids = classes.map(([a, b]) => mid(a, b));
    const top = freq.indexOf(Math.max(...freq));
    const total = freq.reduce((a, b) => a + b, 0);
    // How many values are below `limit` (the end of a class), and that part of the total.
    const below = (limit) => {
      const n = freq.reduce((a, v, i) => a + (classes[i][1] <= limit ? v : 0), 0);
      const g = gcd(n, total);
      return { n, simple: [n / g, total / g] };
    };
    return {
      name,
      classes,
      labels: classes.map(([a, b]) => `${a} ≤ ${letter} < ${b}`),
      freq,
      mids,
      points: mids.map((m, i) => [m, freq[i]]),
      top,
      total,
      below,
    };
  }
  const turbo = grouped('Turbo Grill', 't', 10, 10, [8, 16, 10, 6]);
  const mega = grouped('Mega Grill', 't', 10, 10, [3, 8, 11, 18]);
  const dogs = grouped('Dogs', 'm', 5, 5, [4, 8, 11, 7]);
  const messages = { from: 10, to: 19, sum: 10 + 19, mid: mid(10, 19) };
  const arrived = 41; // minutes, Thursday's order from Turbo Grill

  eq(turbo.total, 40, 'Turbo orders');
  eq(mega.total, 40, 'Mega orders');
  eq(turbo.mids, [15, 25, 35, 45], 'midpoints');
  eq(turbo.points[1], [25, 16], 'the point looked at');
  eq(turbo.classes[turbo.top], [20, 30], 'Turbo class with most orders');
  eq(turbo.below(30), { n: 24, simple: [3, 5] }, 'Turbo under 30 minutes');
  eq(mega.points.at(-1), [45, 18], 'Mega last point');
  eq(mega.mids[mega.top] > turbo.mids[turbo.top], true, 'Mega peaks further right');
  // "generally take longer": the estimated means agree with the peaks
  const est = (s) => s.points.reduce((a, [m, f]) => a + m * f, 0) / s.total;
  eq(est(mega) > est(turbo), true, 'Mega longer on average');
  eq([messages.sum, messages.mid], [29, 14.5], 'counted data midpoint');
  eq(dogs.total, 30, 'dogs');
  eq(dogs.mids, [7.5, 12.5, 17.5, 22.5], 'dog midpoints');
  eq(dogs.below(15), { n: 12, simple: [2, 5] }, 'dogs under 15 kg');
  eq(arrived >= 40 && arrived < 50, true, 'the order is in the last class');
  root.D = { turbo, mega, dogs, messages, arrived, est };
})(typeof window !== 'undefined' ? window : globalThis);
