// Every number in the Choosing a chart lesson, worked out here and checked against what the voice
// says. The page stops if any result differs. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const fail = (m) => {
    throw new Error('data: ' + m);
  };

  // Slide 1: favourite canteen snack of 120 students (categorical), as a pie chart.
  const snacks = {
    names: ['Falafel sandwich', 'Pizza slice', 'Cheese feteer', 'Crêpe', 'Salad'],
    freq: [42, 30, 18, 18, 12],
  };
  snacks.total = sum(snacks.freq);
  snacks.angles = snacks.freq.map((v) => (v / snacks.total) * 360);

  // Slide 2: the class's average daily screen time (hours) in each of the 12 weeks of term.
  const screen = { weeks: 12, hours: [4.2, 4.0, 3.8, 4.4, 5.1, 5.6, 4.9, 4.3, 3.6, 3.2, 3.5, 5.8] };

  // Slide 3: 20 students, daily screen time (hours) and sleep (hours): one point each.
  const pairs = [
    [1.5, 9.0],
    [2.0, 8.8],
    [2.5, 8.9],
    [2.5, 8.3],
    [3.0, 8.5],
    [3.0, 8.0],
    [3.5, 8.1],
    [3.5, 7.6],
    [4.0, 7.9],
    [4.0, 7.4],
    [4.5, 7.6],
    [5.0, 7.1],
    [5.0, 7.5],
    [5.5, 6.9],
    [6.0, 7.0],
    [6.0, 6.5],
    [6.5, 6.6],
    [7.0, 6.2],
    [7.5, 6.4],
    [8.0, 5.8],
  ];
  const corr = (P) => {
    const n = P.length,
      mx = sum(P.map((p) => p[0])) / n,
      my = sum(P.map((p) => p[1])) / n;
    const sxy = sum(P.map(([x, y]) => (x - mx) * (y - my)));
    const sxx = sum(P.map(([x]) => (x - mx) ** 2)),
      syy = sum(P.map(([, y]) => (y - my) ** 2));
    return sxy / Math.sqrt(sxx * syy);
  };
  const scatter = { pairs, r: corr(pairs) };

  // Slide 4: club choices of 8A and 8B (two sets of the same categories): a dual bar chart.
  const clubs = {
    names: ['Chess', 'Drama', 'Football', 'Robotics'],
    a: [6, 8, 7, 9],
    b: [4, 6, 8, 14],
  };
  // Slide 5: Hussein's mobile data (GB) by month, split into video, games and messages.
  const data = {
    months: ['Jan', 'Feb', 'Mar', 'Apr'],
    parts: ['Video', 'Games', 'Messages'],
    gb: [
      [5, 2, 1],
      [4, 3, 1],
      [6, 3, 1],
      [7, 4, 1],
    ],
  };
  data.totals = data.gb.map(sum);

  // The mistake: club votes of the whole year group (categories, so a bar chart, never a line).
  const yearClubs = {
    names: ['Chess', 'Drama', 'Football', 'Robotics', 'Art'],
    freq: [18, 24, 36, 30, 12],
  };

  const D = { snacks, screen, scatter, clubs, data, yearClubs };

  // What the voice says, checked.
  if (snacks.total !== 120) fail('120 students');
  if (snacks.freq[0] !== 42) fail('42 chose falafel');
  if (Math.abs(snacks.angles[0] - 126) > 1e-9) fail('42/120 x 360 = 126');
  if (Math.abs(sum(snacks.angles) - 360) > 1e-9) fail('angles add to 360');
  if (snacks.angles.some((a) => Math.abs(a - Math.round(a)) > 1e-9)) fail('whole-degree angles');
  if (screen.hours.length !== screen.weeks) fail('12 weeks');
  if (pairs.length !== 20) fail('20 students');
  if (!(scatter.r < -0.9)) fail('more screen time goes with less sleep: r = ' + scatter.r);
  if (clubs.b[3] !== 14 || clubs.a[3] !== 9 || !(clubs.b[3] > clubs.a[3]))
    fail('robotics 14 against 9');
  if (data.gb[2].join() !== '6,3,1' || data.totals[2] !== 10) fail('March 6 + 3 + 1 = 10');
  if (data.months.length !== 4) fail('four months');
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
