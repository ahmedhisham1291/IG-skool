// Every number in the lesson "Time series graphs: draw and read", worked out here and checked against
// what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const steps = (a) => a.slice(1).map((v, i) => v - a[i]);
  // The step with the biggest change, up or down: [index of its first point, change].
  const most = (a) => {
    const d = steps(a);
    const i = d.reduce((m, v, k) => (Math.abs(v) > Math.abs(d[m]) ? k : m), 0);
    return [i, d[i]];
  };
  // Noha's screen time in weeks 1 to 6, in hours.
  const hours = [28, 25, 26, 21, 18, 16];
  eq(steps(hours), [-3, 1, -5, -3, -2], 'screen time changes');
  eq(most(hours), [2, -5], 'most from week 3 to week 4');
  eq(
    [Math.max(...hours), hours[0] > hours[5]],
    [28, true],
    'the biggest number, and the trend is down',
  );
  // The followers of the school cat's page at the end of months 1 to 5.
  const cat = [20, 60, 130, 150, 160];
  eq(steps(cat), [40, 70, 20, 10], 'follower rises');
  eq(most(cat), [1, 70], 'most from month 2 to month 3');
  eq(
    [Math.max(...cat), Math.min(...steps(cat))],
    [cat[4], steps(cat)[3]],
    'last: most, least rise',
  );
  // Cups of hot chocolate, Sunday to Thursday.
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
  const cups = [12, 15, 30, 34, 14];
  eq(cups[days.indexOf('Tue')], 30, 'cups on Tuesday');
  eq(steps(cups), [3, 15, 4, -20], 'cup changes');
  eq(most(cups), [3, -20], 'most from Wednesday to Thursday');
  root.D = { hours, cat, days, cups, steps };
})(typeof window !== 'undefined' ? window : globalThis);
