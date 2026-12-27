// Every number in the lesson "Stem-and-leaf diagrams: the best average", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sort = (a) => [...a].sort((p, q) => p - q);
  const mode = (a) => {
    const n = (v) => a.filter((x) => x === v).length;
    const best = Math.max(...a.map(n));
    return [...new Set(a.filter((v) => n(v) === best))];
  };
  const median = (a) => {
    const s = sort(a),
      h = s.length / 2;
    return s.length % 2 ? s[Math.floor(h)] : (s[h - 1] + s[h]) / 2;
  };
  const range = (a) => Math.max(...a) - Math.min(...a);
  const total = (a) => a.reduce((p, q) => p + q, 0);
  const mean = (a) => total(a) / a.length;
  // The leaves of every stem, in the order given.
  const rows = (a, stems) =>
    stems.map((s) => a.filter((v) => Math.floor(v / 10) === s).map((v) => v % 10));
  // Crisps in ten packets, in order.
  const crisps = [18, 24, 25, 27, 28, 30, 30, 33, 35, 60];
  const crispStems = [1, 2, 3, 4, 5, 6];
  const inRow = (s) => crisps.filter((v) => Math.floor(v / 10) === s);
  eq([crisps.length, total(crisps), mean(crisps)], [10, 310, 31], 'ten packets, total and mean');
  eq([2, 3].map(inRow).map(total), [104, 128], 'the totals of rows two and three');
  eq(rows(crisps, [4, 5]), [[], []], 'stems four and five have no leaves');
  // The wrong way: a mean for every row, then the mean of those.
  const rowMeans = [1, 2, 3, 6].map(inRow).map(mean);
  eq(rowMeans, [18, 26, 32, 60], 'the row means');
  eq([total(rowMeans), mean(rowMeans)], [136, 34], 'the mean of the row means');
  eq([inRow(6).length, inRow(2).length], [1, 4], 'packets in the last and the second row');
  // The other averages, and what they say about a normal packet.
  eq([mode(crisps), inRow(3).filter((v) => v === 30).length], [[30], 2], 'the mode, twice');
  eq([crisps[4], crisps[5], median(crisps)], [28, 30, 29], 'the fifth, the sixth and the median');
  eq(crisps.filter((v) => v >= mean(crisps)).length, 3, 'packets with 31 or more');
  eq([crisps.filter((v) => v < 29).length, crisps.filter((v) => v > 29).length], [5, 5], 'halves');
  const over = crisps.filter((v) => v > 30);
  eq([over, (100 * over.length) / crisps.length], [[33, 35, 60], 30], 'more than thirty, per cent');
  // The diagram with no key: nine values, the row of stem 2 is the longest.
  const lostStems = [1, 2, 3];
  const lost = [
    [4, 8],
    [1, 5, 5, 9],
    [0, 3, 6],
  ];
  eq(total(lost.map((r) => r.length)), 9, 'nine values');
  eq([lost[1].includes(5), Math.max(...lost.map((r) => r.length))], [true, 4], 'the longest row');
  // Heights of eight players, in cm.
  const tall = [138, 141, 143, 146, 152, 152, 155, 157];
  const tallStems = [13, 14, 15];
  eq([tall.length, tall[0], total(tall), mean(tall)], [8, 138, 1184, 148], 'eight players');
  const big = tall.filter((v) => v > 150).length;
  eq([big, (100 * big) / tall.length], [4, 50], 'taller than 150 cm, per cent');
  root.D = { crisps, crispStems, rowMeans, over, lost, lostStems, tall, tallStems };
  Object.assign(root.D, { rows, mode, median, range, total, mean });
})(typeof window !== 'undefined' ? window : globalThis);
