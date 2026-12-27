// Every number in the lesson "Choosing a chart: change, links and groups", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // Slide 1: the height of the bean plant at the end of weeks 1 to 5, in cm.
  const bean = [2, 5, 9, 14, 16];
  const grew = bean.slice(1).map((v, i) => v - bean[i]);
  eq(grew, [3, 4, 5, 2], 'growth');
  eq([Math.max(...grew), grew.indexOf(5)], [5, 2], 'fastest from week 3 to week 4');
  // Slide 2: height and long jump of 8 students, in cm. Hussein is 152 cm tall and jumps 175 cm.
  const jumps = [
    [140, 150],
    [145, 165],
    [148, 160],
    [152, 175],
    [155, 180],
    [160, 178],
    [163, 190],
    [168, 200],
  ];
  eq(jumps.length, 8, 'students');
  eq(jumps[3], [152, 175], 'Hussein');
  eq([jumps[2][0] > jumps[1][0], jumps[2][1] < jumps[1][1]], [true, true], 'taller, jumps less');
  // Slide 3: lunch times of 30 students, in classes of five minutes (0 < t ≤ 5 and so on).
  const lunch = [3, 12, 10, 5];
  eq(sum(lunch), 30, 'students at lunch');
  eq(lunch[1] + lunch[2] > 15, true, 'most take 5 to 15 minutes');
  // Slide 4: twelve quiz scores out of 50, in order.
  const scores = [18, 23, 27, 27, 31, 34, 35, 36, 38, 42, 45, 49];
  const stems = [1, 2, 3, 4];
  const leaves = stems.map((s) =>
    scores.filter((v) => Math.floor(v / 10) === s).map((v) => v % 10),
  );
  eq(scores.length, 12, 'scores');
  eq(
    [...scores].sort((p, q) => p - q),
    scores,
    'the scores are in order',
  );
  eq(leaves[1], [3, 7, 7], 'three scores in the twenties');
  eq(scores.filter((v) => v === 27).length, 2, 'two students scored 27');
  eq(
    Math.max(...leaves.map((l) => l.length)),
    leaves[2].length,
    'the thirties are the longest row',
  );
  // The three little charts of "your turn" have no numbers in the voice: our own small shapes.
  const turn = {
    bus: [4, 4, 5, 5, 6, 7, 7, 9, 10, 12],
    melons: [6, 14, 13, 7],
    bikes: [
      [1, 9],
      [1, 8],
      [2, 8.5],
      [2, 7],
      [3, 7.5],
      [3, 6],
      [4, 6.5],
      [4, 5],
      [5, 5.5],
      [5, 4.2],
      [6, 4.6],
      [6, 3.4],
      [7, 3.6],
      [8, 2.6],
      [9, 2],
    ],
  };
  eq([turn.bus.length, sum(turn.melons), turn.bikes.length], [10, 40, 15], 'your turn');
  root.D = { bean, grew, jumps, lunch, scores, stems, leaves, turn, sum };
})(typeof window !== 'undefined' ? window : globalThis);
