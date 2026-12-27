// Every number in the lesson "Time series graphs: compare and estimate", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const steps = (a) => a.slice(1).map((v, i) => v - a[i]);
  const half = (a, b) => (a + b) / 2;
  // Cups sold in weeks 1 to 6, and what is left in the shop.
  const juice = [50, 46, 40, 30, 24, 16];
  const choc = [10, 14, 20, 30, 38, 44];
  const left = { juice: 25, choc: 40 };
  eq(juice.filter((v, i) => v === choc[i]).length, 1, 'the lines meet once');
  eq([juice[3], choc[3]], [30, 30], 'both are 30 in week 4');
  eq(
    [juice[0] > choc[0], choc[5] > juice[5]],
    [true, true],
    'juice first, hot chocolate at the end',
  );
  eq(
    [steps(juice).every((d) => d < 0), steps(choc).every((d) => d > 0)],
    [true, true],
    'one trend is down and one is up',
  );
  eq(
    [left.juice > juice[5], left.choc < choc[5]],
    [true, true],
    'enough juice, not enough chocolate',
  );
  // Tea at 0, 5, 10, 15 and 20 minutes, in degrees.
  const mins = [0, 5, 10, 15, 20];
  const tea = [90, 70, 58, 50, 46];
  eq(steps(tea), [-20, -12, -8, -4], 'the falls get smaller');
  eq([half(5, 10), half(tea[1], tea[2])], [7.5, 64], 'half way between 5 and 10 minutes');
  // The temperature outside at 08:00, 12:00, 16:00 and 20:00, and one more look at 14:00.
  const hours = [8, 12, 16, 20];
  const air = [16, 24, 23, 18];
  const extra = [14, 26];
  eq(steps(hours), [4, 4, 4], 'every four hours');
  eq(hours[air.indexOf(Math.max(...air))], 12, 'the highest measured point is at 12:00');
  eq(extra[1] > Math.max(...air), true, 'at 14:00 it was hotter');
  eq(60 * 60, 3600, 'seconds in an hour');
  // Two bean plants in weeks 1 to 5, in cm.
  const sun = [2, 6, 12, 18, 26];
  const dark = [4, 8, 11, 13, 14];
  eq([sun[1], dark[1], sun[2], dark[2]], [6, 8, 12, 11], 'weeks 2 and 3');
  eq(sun.findIndex((v, i) => v > dark[i]) + 1, 3, 'taller for the first time in week 3');
  eq([sun[3], sun[4], half(sun[3], sun[4])], [18, 26, 22], 'half way between weeks 4 and 5');
  root.D = { juice, choc, left, mins, tea, hours, air, extra, sun, dark, steps };
})(typeof window !== 'undefined' ? window : globalThis);
