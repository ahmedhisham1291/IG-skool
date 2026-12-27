// Every number in the lesson "Frequency diagrams: measured data", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in
// Node (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // Minutes from the alarm to getting up, 12 friends, in the order of the list.
  const times = [4.5, 12, 5, 8.5, 2, 7, 10, 13.5, 6, 18, 9, 3];
  // The class a < t ≤ b: just above a, up to and including b.
  const classes = [
    [0, 5],
    [5, 10],
    [10, 15],
    [15, 20],
  ];
  const label = ([a, b]) => `${a} < t ≤ ${b}`;
  const classOf = times.map((t) => classes.findIndex(([a, b]) => a < t && t <= b));
  const count = (home) => classes.map((_, c) => home.filter((h) => h === c).length);
  const freq = count(classOf);
  // Eslam puts exactly 10 in the class 10 < t ≤ 15.
  const wrongOf = times.map((t, i) => (t === 10 ? 2 : classOf[i]));
  const wrongFreq = count(wrongOf);
  const weekend = [1, 2, 4, 5];

  eq(times.length, 12, 'friends');
  eq(freq, [4, 5, 2, 1], 'frequencies');
  eq([freq[0] + freq[1], freq[0] + freq[1] + freq[2], sum(freq)], [9, 11, 12], 'running total');
  eq(
    classes.map(([a, b]) => b - a),
    [5, 5, 5, 5],
    'each class is five minutes wide',
  );
  eq([times[0], classOf[0]], [4.5, 0], "Hadeer's time");
  eq([times[9], classOf[9]], [18, 3], "Eslam's time");
  eq([classOf[times.indexOf(5)], classOf[times.indexOf(10)]], [0, 1], 'the times on a wall');
  eq(wrongFreq, [4, 4, 3, 1], "Eslam's frequencies");
  eq(wrongFreq[0] + wrongFreq[1], 8, "Eslam's ten minutes or less");
  eq(times.filter((t) => t <= 10).length, 9, 'ten minutes or less, from the list');
  eq(sum(weekend), 12, 'the same twelve friends');
  eq(weekend[0] + weekend[1], 3, 'weekend, ten minutes or less');
  eq(weekend[3], 5, 'weekend, the last bar');
  root.D = { times, classes, classOf, freq, wrongOf, wrongFreq, weekend, label, sum };
})(typeof window !== 'undefined' ? window : globalThis);
