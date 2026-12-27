// Every number in the lesson "Frequency diagrams: counted data", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in
// Node (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // How many values are in each class [a, b], both ends included; a value may fit two classes.
  const count = (values, classes) =>
    classes.map(([a, b]) => values.filter((v) => v >= a && v <= b).length);
  const label = ([a, b]) => `${a}–${b}`;

  // Pencils lost by 20 students, in the order of the list.
  const pencils = [3, 7, 12, 6, 1, 9, 5, 17, 8, 2, 11, 6, 13, 4, 8, 10, 7, 0, 15, 5];
  const classes = [
    [0, 4],
    [5, 9],
    [10, 14],
    [15, 19],
  ];
  const freq = count(pencils, classes);
  const classOf = pencils.map((v) => classes.findIndex(([a, b]) => v >= a && v <= b));
  // Youssef's classes share their ends, so 5, 10 and 15 are counted twice.
  const wrong = [
    [0, 5],
    [5, 10],
    [10, 15],
    [15, 20],
  ];
  const wrongFreq = count(pencils, wrong);
  const episodes = {
    labels: ['0–9', '10–19', '20–29', '30–39'],
    freq: [6, 12, 7, 3],
  };

  eq(pencils.length, 20, 'students');
  eq(freq, [5, 9, 4, 2], 'frequencies');
  eq(sum(freq), 20, 'total');
  eq([freq[0] + freq[1], freq[0] + freq[1] + freq[2]], [14, 18], 'running total');
  const same = (v) => pencils.filter((p) => p === v).length;
  eq(Math.max(...pencils.map(same)), 2, 'no pile is higher than two');
  eq(
    classes.map(([a, b]) => b - a + 1),
    [5, 5, 5, 5],
    'each class holds five numbers',
  );
  eq(pencils.slice(0, 9).filter((_, i) => classOf[i] === 1).length, 5, 'the fifth line is the 8');
  eq([pencils[7], classOf[7]], [17, 3], "Eslam's number");
  eq(pencils[17], 0, "Hadeer's number");
  eq(freq[1] - freq[2], 5, 'how many more');
  eq(freq[2] + freq[3], 6, 'ten pencils or more');
  eq(pencils.filter((v) => v >= 10).length, 6, 'ten or more, from the list');
  eq(wrongFreq, [7, 10, 5, 2], "Youssef's frequencies");
  eq(sum(wrongFreq), 24, "Youssef's total");
  eq(same(5) + same(10) + same(15), 24 - 20, 'values counted twice');
  eq(episodes.freq[2], 7, 'episodes, part A');
  eq(episodes.freq[0] + episodes.freq[1], 18, 'episodes, part B');
  eq(sum(episodes.freq), 28, 'episodes, part C');
  root.D = { pencils, classes, classOf, freq, wrong, wrongFreq, episodes, label, sum };
})(typeof window !== 'undefined' ? window : globalThis);
