// Every number in the Stem-and-leaf diagrams lesson, worked out here from the raw values and
// checked against the answers the narration says. The page stops if any result differs.
// Runs in the browser and in Node.
(function (root) {
  // Rows of a stem-and-leaf diagram (stem = tens, leaf = units), in the order the values come
  // (unordered) or with each row's leaves sorted (ordered).
  function rows(values, ordered) {
    const stems = [...new Set(values.map((v) => Math.floor(v / 10)))].sort((a, b) => a - b);
    const all = [];
    for (let s = stems[0]; s <= stems.at(-1); s++) all.push({ stem: s, leaves: [] });
    for (const v of values) all[Math.floor(v / 10) - stems[0]].leaves.push(v % 10);
    if (ordered) for (const r of all) r.leaves.sort((a, b) => a - b);
    return all;
  }
  const sorted = (v) => [...v].sort((a, b) => a - b);
  // Read every value back from the rows (stem and leaf with the key: tens and units).
  const read = (R) => R.flatMap((r) => r.leaves.map((l) => r.stem * 10 + l));
  function stats(values) {
    const v = sorted(values),
      n = v.length;
    const count = {};
    for (const x of v) count[x] = (count[x] || 0) + 1;
    const top = Math.max(...Object.values(count));
    const modes = Object.keys(count)
      .filter((k) => count[k] === top)
      .map(Number);
    const median = n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2;
    return { v, n, modes, top, median, range: v.at(-1) - v[0], min: v[0], max: v.at(-1) };
  }

  // keepy-ups at the Year 8 football trial, in the order they were done; Yassir's 30 comes late
  const trial = [23, 41, 17, 35, 28, 52, 19, 34, 26, 38, 44, 21];
  const D = {
    trial: { raw: trial, un: rows(trial, false), or: rows(trial, true), ...stats(trial) },
    late: stats([...trial, 30]),
    // battery left, %, on 20 phones at the end of the school day
    battery: stats([8, 9, 12, 15, 15, 20, 23, 26, 27, 27, 31, 34, 34, 34, 38, 42, 45, 49, 50, 56]),
    // class quiz scores out of 50
    quiz: stats([18, 19, 24, 25, 25, 30, 32, 35, 35, 35, 37, 41, 43, 45]),
    // seconds to finish a game level, 14 students
    level: stats([45, 48, 50, 52, 52, 56, 59, 61, 63, 63, 63, 67, 70, 74]),
  };
  D.battery.rows = rows(D.battery.v, true);
  D.battery.under20 = D.battery.v.filter((x) => x < 20).length;
  D.quiz.rows = rows(D.quiz.v, true);
  D.quiz.leafFives = D.quiz.v.filter((x) => x % 10 === 5).length;
  D.level.rows = rows(D.level.v, true);
  D.late.rows = rows(D.late.v, true);

  const bad = [];
  const eq = (a, b, what) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(what + ' ' + JSON.stringify(a));
  };
  const show = (R) => R.map((r) => `${r.stem}|${r.leaves.join('')}`).join(' ');
  eq(show(D.trial.un), '1|79 2|3861 3|548 4|14 5|2', 'trial unordered');
  eq(show(D.trial.or), '1|79 2|1368 3|458 4|14 5|2', 'trial ordered');
  eq(read(D.trial.or), D.trial.v, 'trial read back');
  eq([D.trial.n, D.trial.median, D.trial.range], [12, 31, 35], 'trial n, median, range');
  eq([D.late.n, D.late.v[6], D.late.median, D.late.range], [13, 30, 30, 35], 'with Yassir');
  eq(show(D.battery.rows), '0|89 1|255 2|03677 3|14448 4|259 5|06', 'battery rows');
  eq(
    [D.battery.n, D.battery.modes, D.battery.v[9], D.battery.v[10]],
    [20, [34], 27, 31],
    'battery',
  );
  eq([D.battery.median, D.battery.range, D.battery.under20], [29, 48, 5], 'battery answers');
  eq(show(D.quiz.rows), '1|89 2|455 3|025557 4|135', 'quiz rows');
  eq([D.quiz.modes, D.quiz.top, D.quiz.leafFives], [[35], 3, 6], 'quiz mode and the leaf 5');
  eq(show(D.level.rows), '4|58 5|02269 6|13337 7|04', 'level rows');
  eq([D.level.n, D.level.modes, D.level.v[6], D.level.v[7]], [14, [63], 59, 61], 'level');
  eq([D.level.median, D.level.range], [60, 29], 'level answers');
  if (bad.length) throw new Error('data.js: wrong answers: ' + bad.join('; '));
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
