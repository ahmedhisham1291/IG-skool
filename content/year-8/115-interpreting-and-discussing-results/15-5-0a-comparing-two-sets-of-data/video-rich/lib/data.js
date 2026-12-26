// Every number in the Comparing two sets of data lesson, worked out here and checked against what
// the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // How the asked students of each campus travel to school.
  const ways = ['Walk', 'Bus', 'Car'];
  const campus = (name, freq) => {
    const n = sum(freq);
    return { name, freq, n, pct: freq.map((v) => (100 * v) / n) };
  };
  const north = campus('North', [20, 20, 10]);
  const south = campus('South', [24, 36, 20]);
  const mixed = ways.map((_, i) => north.freq[i] + south.freq[i]);

  // With me 1: journey times in classes of ten minutes, plotted at the midpoints.
  const journey = {
    classes: [0, 10, 20, 30, 40].map((a) => [a, a + 10]),
    north: [6, 18, 14, 8, 4],
    south: [10, 16, 26, 20, 8],
  };
  journey.mid = journey.classes.map(([a, b]) => (a + b) / 2);
  // With me 2: ten quiz scores from each campus, back to back.
  const quiz = {
    north: [14, 17, 21, 23, 25, 28, 31, 34, 36, 42],
    south: [12, 19, 22, 26, 27, 33, 35, 38, 41, 45],
    stems: [1, 2, 3, 4],
  };
  quiz.leaves = (who) =>
    quiz.stems.map((s) => quiz[who].filter((v) => Math.floor(v / 10) === s).map((v) => v % 10));
  // With me 3: distance to school (km) and journey time (minutes), one point for each student.
  const trips = [
    [0.8, 9],
    [1.2, 14],
    [1.6, 12],
    [2.1, 18],
    [2.6, 17],
    [3, 24],
    [3.4, 21],
    [4.1, 27],
    [4.5, 32],
    [5.2, 30],
    [5.8, 37],
    [6.4, 35],
    [7, 43],
    [7.5, 41],
  ];
  // With me 4: bus riders, month by month.
  const riders = {
    months: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
    north: [13, 15, 16, 18, 19, 20],
    south: [22, 26, 29, 33, 35, 36],
  };

  if (north.n !== 50 || north.freq.join() !== '20,20,10') fail('North: 50 students, 20, 20, 10');
  if (south.n !== 80 || south.freq.join() !== '24,36,20') fail('South: 80 students, 24, 36, 20');
  if (north.pct.join() !== '40,40,20') fail('North 40%, 40%, 20%');
  if (south.pct.join() !== '30,45,25') fail('South 30%, 45%, 25%');
  if (sum(north.pct) !== 100 || sum(south.pct) !== 100) fail('each bar is 100% tall');
  if (!(south.freq[0] > north.freq[0] && north.pct[0] > south.pct[0])) fail('the order flips');
  if (!south.freq.every((v, i) => v > north.freq[i])) fail('South looks bigger every time');
  if (mixed[0] !== 44) fail('44 walkers in the mixed pie');
  if (sum(journey.north) !== north.n || sum(journey.south) !== south.n) fail('journey totals');
  if (journey.mid.join() !== '5,15,25,35,45') fail('polygon midpoints');
  if (quiz.north.length !== 10 || quiz.south.length !== 10) fail('ten scores each');
  if (sum(quiz.leaves('north').map((l) => l.length)) !== 10) fail('every North score kept');
  if (sum(quiz.leaves('south').map((l) => l.length)) !== 10) fail('every South score kept');
  if (riders.north[5] !== north.freq[1] || riders.south[5] !== south.freq[1]) fail('riders end');
  root.D = { ways, north, south, mixed, journey, quiz, trips, riders };
})(typeof window !== 'undefined' ? window : globalThis);
