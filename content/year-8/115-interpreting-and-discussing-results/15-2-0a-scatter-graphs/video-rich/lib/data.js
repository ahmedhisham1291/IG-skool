// Every number in the Scatter graphs lesson, worked out here and checked against what the voice
// says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const ok = (cond, what) => {
    if (!cond) throw new Error('data: ' + what);
  };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  // A set of points with its drawn line of best fit y = m x + c.
  function scatter(points, m, c) {
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const mx = mean(xs),
      my = mean(ys);
    const sxy = points.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0),
      sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0),
      syy = ys.reduce((a, y) => a + (y - my) ** 2, 0);
    const at = (x) => m * x + c;
    const lo = Math.min(...xs),
      hi = Math.max(...xs);
    const fit = (x) => my + (sxy / sxx) * (x - mx); // least squares, to check the drawn line
    return {
      points,
      at,
      lo,
      hi,
      r: sxy / Math.sqrt(sxx * syy), // how close to a straight line, -1 to 1
      above: points.filter(([x, y]) => y > at(x)).length,
      below: points.filter(([x, y]) => y < at(x)).length,
      off: Math.max(Math.abs(at(lo) - fit(lo)), Math.abs(at(hi) - fit(hi))),
    };
  }
  // ten phones: age in years, battery life in hours; the first two are the ones the voice plots
  const phones = scatter(
    [
      [1, 22],
      [6, 5],
      [1.5, 19],
      [2, 19],
      [2.5, 16],
      [3, 14],
      [3, 16],
      [5, 10],
      [5.5, 7],
      [6, 7],
    ],
    -3,
    24,
  );
  // ten basketball players: hours of practice a week, free throws scored out of 30
  const hoops = scatter(
    [
      [2, 10],
      [2.5, 9],
      [3, 12],
      [4, 11],
      [4.5, 15],
      [5.5, 15],
      [6, 18],
      [6.5, 17],
      [7, 20],
      [8, 20],
    ],
    2,
    5,
  );
  // pictures of the types, on axes with no numbers (0 to 100 each way)
  const LX = [15, 22, 28, 35, 42, 50, 57, 65, 72, 80];
  const line = (x) => 0.75 * x + 20;
  const around = (d) =>
    scatter(
      LX.map((x, i) => [x, line(x) + d[i]]),
      0.75,
      20,
    );
  const strong = around([-2, -3, 3, -4, 2, -3, 3, -3, 2, 3]);
  const weak = around([14, -13, 17, -18, 12, -16, 15, -19, -12, 16]);
  const none = scatter(
    [
      [12, 60],
      [20, 25],
      [25, 80],
      [35, 45],
      [42, 15],
      [48, 72],
      [60, 35],
      [66, 85],
      [75, 20],
      [84, 58],
    ],
    0,
    50,
  );

  ok(phones.points.length === 10 && hoops.points.length === 10, 'ten points each');
  ok(phones.points[0].join() === '1,22' && phones.points[1].join() === '6,5', 'the two phones');
  ok(phones.r < -0.95, 'phones: strong negative');
  ok(phones.above === 5 && phones.below === 5, 'phones: five above, five below');
  ok(phones.off < 0.6, 'phones: the line fits');
  ok(phones.lo === 1 && phones.hi === 6, 'phones: data from one to six years');
  ok(phones.at(4) === 12, 'four years: twelve hours');
  ok(!phones.points.some(([x]) => x === 4), 'no four-year-old phone in the survey');
  ok(phones.at(10) === -6, 'ten years: minus six hours');
  ok(hoops.r > 0.9 && hoops.off < 0.6, 'players: strong positive, the line fits');
  ok(hoops.above === 5 && hoops.below === 5, 'players: five above, five below');
  ok(hoops.at(2) === 9 && hoops.at(8) === 21 && hoops.at(5) === 15, 'players: 9, 21, 15');
  const steps = { hours: 8 - 2, rise: hoops.at(8) - hoops.at(2), more: 5 - 2 };
  steps.each = steps.rise / steps.hours;
  ok(steps.hours === 6 && steps.rise === 12 && steps.each === 2, 'two for each hour');
  ok(hoops.at(2) + steps.more * steps.each === 15, 'nine plus six is fifteen');
  ok(hoops.hi < 15, 'fifteen hours is outside the data');
  ok(strong.r > 0.95 && strong.above === 5 && strong.below === 5, 'picture: strong');
  ok(
    weak.r > 0.5 && weak.r < 0.8 && weak.above === 5 && weak.below === 5,
    'picture: weak ' + weak.r,
  );
  ok(Math.abs(none.r) < 0.1, 'picture: no correlation ' + none.r);
  const lasted = 11.5; // hours, the four-year-old phone in the end
  ok(Math.abs(lasted - phones.at(4)) <= 1, 'close to the line');
  root.D = { phones, hoops, steps, strong, weak, none, lasted };
})(typeof window !== 'undefined' ? window : globalThis);
