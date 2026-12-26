// Every number in the Back-to-back stem-and-leaf diagrams lesson, worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in
// Node (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(
        `data: ${what}: ${JSON.stringify(got)}, the voice says ${JSON.stringify(want)}`,
      );
  };
  function set(name, values) {
    const o = [...values].sort((a, b) => a - b),
      n = o.length;
    const count = (v) => o.filter((x) => x === v).length;
    const most = Math.max(...o.map(count));
    const total = o.reduce((a, b) => a + b, 0);
    // the places (counting from 1) of the middle value or the two middle values
    const middle = n % 2 ? [(n + 1) / 2] : [n / 2, n / 2 + 1];
    return {
      name,
      values,
      ordered: o,
      n,
      most,
      modes: [...new Set(o.filter((v) => count(v) === most))],
      middle,
      median: middle.reduce((a, p) => a + o[p - 1], 0) / middle.length,
      min: o[0],
      max: o[n - 1],
      range: o[n - 1] - o[0],
      total,
      mean: total / n,
      row: (stem) => o.filter((v) => Math.floor(v / 10) === stem).map((v) => v % 10),
    };
  }
  // lap times in seconds, in the order they were driven
  const falcons = set('Falcons', [43, 57, 38, 49, 52, 41, 58, 46, 43, 54, 47]);
  const sharks = set('Sharks', [48, 56, 59, 51, 54, 56, 49, 58, 52, 56, 50, 59]);
  // sit-ups in one minute
  const classP = set('Class P', [18, 19, 21, 24, 24, 27, 30, 32, 35]);
  const classQ = set('Class Q', [22, 26, 28, 31, 33, 33, 36, 40, 44]);

  eq([falcons.n, sharks.n, falcons.n + sharks.n], [11, 12, 23], 'laps');
  eq([Math.min(falcons.min, sharks.min), Math.max(falcons.max, sharks.max)], [38, 59], 'all laps');
  eq(falcons.row(4), [1, 3, 3, 6, 7, 9], 'Falcons, stem 4');
  eq(falcons.row(5), [2, 4, 7, 8], 'Falcons, stem 5');
  eq([falcons.modes, falcons.most], [[43], 2], 'Falcons mode');
  eq([sharks.modes, sharks.most], [[56], 3], 'Sharks mode');
  eq(falcons.middle, [6], 'Falcons middle place');
  eq(falcons.ordered.slice(0, 6), [38, 41, 43, 43, 46, 47], 'counting to the sixth');
  eq(falcons.median, 47, 'Falcons median');
  eq(sharks.middle, [6, 7], 'Sharks middle places');
  eq([sharks.ordered[5], sharks.ordered[6], sharks.median], [54, 56, 55], 'Sharks median');
  eq([falcons.max, falcons.min, falcons.range], [58, 38, 20], 'Falcons range');
  eq([sharks.max, sharks.min, sharks.range], [59, 48, 11], 'Sharks range');
  eq([falcons.total, falcons.mean], [528, 48], 'Falcons mean');
  eq([sharks.total, sharks.mean], [648, 54], 'Sharks mean');
  eq([classP.n, classQ.n, classP.middle], [9, 9, [5]], 'nine students, the fifth');
  eq([classP.median, classQ.median], [24, 33], 'class medians');
  eq([classP.max, classP.min, classP.range], [35, 18, 17], 'Class P range');
  eq([classQ.max, classQ.min, classQ.range], [44, 22, 22], 'Class Q range');
  eq(classQ.total > classP.total, true, 'Class Q more sit-ups on average');
  root.D = { falcons, sharks, classP, classQ };
})(typeof window !== 'undefined' ? window : globalThis);
