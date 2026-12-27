// Every number in the lesson "Choosing a chart: comparing and sharing", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // One set of club votes, from classes 8A and 8B: four questions, four charts.
  const clubs = ['Chess', 'Drama', 'Football', 'Robotics'];
  const a = [7, 5, 8, 4];
  const b = [5, 4, 10, 11];
  const total = a.map((v, i) => v + b[i]);
  const all = sum(total);
  const angles = total.map((v) => (v * 360) / all);
  eq(total, [12, 9, 18, 15], 'votes for each club');
  eq(all, 54, 'all the votes');
  eq(Math.max(...total), total[2], 'football got the most');
  eq(b[3] > a[3], true, '8B likes robotics more');
  eq([a[2], b[2], a[2] + b[2]], [8, 10, 18], 'football, the parts and the total');
  eq(all / total[2], 3, 'football is one third');
  eq(angles, [80, 60, 120, 100], 'the angles');
  eq(sum(angles), 360, 'the full circle');
  // The three little charts of "your turn" have no numbers in the voice: our own small shapes.
  const turn = {
    years: ['Year 7', 'Year 8', 'Year 9'],
    boys: [14, 12, 15],
    girls: [13, 16, 12],
    money: [50, 30, 20], // snacks, games, savings, in per cent
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
    hot: [6, 7, 9, 8, 10],
    cold: [9, 8, 5, 6, 4],
  };
  eq(sum(turn.money), 100, 'the parts of the pocket money');
  root.D = { clubs, a, b, total, all, angles, turn, sum };
})(typeof window !== 'undefined' ? window : globalThis);
