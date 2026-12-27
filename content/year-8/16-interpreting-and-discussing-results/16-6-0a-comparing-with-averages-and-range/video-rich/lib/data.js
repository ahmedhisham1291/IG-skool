// Every number in the lesson "Using statistics: the mean and the range", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const total = (a) => a.reduce((p, q) => p + q, 0);
  const mean = (a) => total(a) / a.length;
  const range = (a) => Math.max(...a) - Math.min(...a);
  // Points in each basketball game this year.
  const hadeer = [12, 15, 12, 14, 12];
  const eslam = [4, 20, 9, 18, 6, 22, 5];
  eq([hadeer.length, total(hadeer), mean(hadeer), range(hadeer)], [5, 65, 13, 3], 'Hadeer');
  eq([eslam.length, total(eslam), mean(eslam), range(eslam)], [7, 84, 12, 18], 'Eslam');
  eq([Math.max(...hadeer), Math.min(...hadeer)], [15, 12], 'her highest and lowest');
  eq([Math.max(...eslam), Math.min(...eslam)], [22, 4], 'his highest and lowest');
  // Moving a coin from one tower to another: [from, to]. After the three moves every tower is 13.
  const moves = [
    [1, 0],
    [1, 2],
    [3, 4],
  ];
  const level = [...hadeer];
  for (const [a, b] of moves) {
    level[a] -= 1;
    level[b] += 1;
  }
  eq(level, [13, 13, 13, 13, 13], 'level towers');
  // The coins of each pile, row by row from the bottom.
  const pileH = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  const pileE = [13, 12, 11, 10, 9, 8, 7, 6, 5, 3];
  eq([total(pileH), total(pileE)], [65, 84], 'coins in the piles');
  // Minutes late.
  const busA = [2, 3, 4, 3, 3];
  const busB = [0, 9, 1, 0, 8, 0];
  eq([total(busA), busA.length, mean(busA), range(busA)], [15, 5, 3, 2], 'bus A');
  eq([total(busB), busB.length, mean(busB), range(busB)], [18, 6, 3, 9], 'bus B');
  root.D = { hadeer, eslam, moves, pileH, pileE, busA, busB, total, mean, range };
})(typeof window !== 'undefined' ? window : globalThis);
