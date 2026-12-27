// Every number in the lesson "Using statistics: choose the average", worked out here and checked against
// what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sort = (a) => [...a].sort((p, q) => p - q);
  const total = (a) => a.reduce((p, q) => p + q, 0);
  const mean = (a) => total(a) / a.length;
  // Every value that comes most often; none when each value comes once.
  const mode = (a) => {
    const n = (v) => a.filter((x) => x === v).length;
    const best = Math.max(...a.map(n));
    return best === 1 ? [] : [...new Set(a.filter((v) => n(v) === best))];
  };
  const median = (a) => {
    const s = sort(a),
      h = s.length / 2;
    return s.length % 2 ? s[Math.floor(h)] : (s[h - 1] + s[h]) / 2;
  };
  // Pocket money of seven friends, in pounds a week, as Aya wrote it down.
  const money = [70, 50, 300, 60, 90, 50, 80];
  const inOrder = sort(money);
  eq(inOrder, [50, 50, 60, 70, 80, 90, 300], 'in order');
  eq([mode(money), median(money), total(money), mean(money)], [[50], 70, 700, 100], 'the averages');
  eq(
    [money.filter((v) => v >= 100).length, money.filter((v) => v < 100).length],
    [1, 6],
    'one, six',
  );
  eq(
    [money.filter((v) => v < 70).length, money.filter((v) => v > 70).length],
    [3, 3],
    'three, three',
  );
  // Shoe sizes sold in one day.
  const shoes = [36, 37, 37, 37, 38, 39, 40];
  const shoes2 = [38, 40, 41, 41, 41, 42];
  const once = [36, 37, 38, 39];
  eq([mode(shoes), mode(shoes2), mode(once)], [[37], [41], []], 'the modes');
  eq([mean(shoes) > 37.5, mean(shoes) < 38], [true, true], 'a bit less than 38');
  // Goals in twenty matches: goals, frequency.
  const table = [
    [0, 3],
    [1, 7],
    [2, 6],
    [3, 4],
  ];
  const goals = table.flatMap(([v, f]) => Array(f).fill(v));
  eq([goals.length, mode(goals), Math.max(...table.map((r) => r[1]))], [20, [1], 7], 'mode');
  eq([goals[9], goals[10], median(goals)], [1, 2, 1.5], 'the tenth, the eleventh, the median');
  eq([table.map(([v, f]) => v * f), total(goals), mean(goals)], [[0, 7, 12, 12], 31, 1.55], 'mean');
  // Five friends walk to school.
  const walk = [6, 9, 6, 7, 12];
  const cat = [6, 9, 6, 7, 62];
  eq([sort(walk), median(walk), total(walk), mean(walk)], [[6, 6, 7, 9, 12], 7, 40, 8], 'walking');
  eq([median(cat), total(cat), mean(cat)], [7, 90, 18], 'with the cat');
  eq(cat.filter((v) => v < 18).length, 4, 'four are faster');
  root.D = { money, inOrder, shoes, shoes2, once, table, goals, walk, cat };
  Object.assign(root.D, { sort, total, mean, mode, median });
})(typeof window !== 'undefined' ? window : globalThis);
