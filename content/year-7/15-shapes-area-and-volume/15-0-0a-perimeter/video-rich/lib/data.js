// Every number in the lesson comes from here, and is worked out and checked on load.
// Shapes are closed lists of ground corners [x, z] in metres (or centimetres on paper).
(function (root) {
  const side = (pts, i) => {
    const a = pts[i],
      b = pts[(i + 1) % pts.length];
    return Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1000) / 1000;
  };
  const sides = (pts) => pts.map((_, i) => side(pts, i));
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const D = {
    pitch: [
      [0, 0],
      [50, 0],
      [50, 30],
      [0, 30],
    ],
    // flower bed: the ant starts at the top corner, walks down 3, along 4, back up 5
    bed: [
      [0, 3],
      [0, 0],
      [4, 0],
    ],
    // L-shape on 1 cm squared paper, walked from the bottom-left corner
    grid: [
      [0, 0],
      [4, 0],
      [4, 1],
      [2, 1],
      [2, 3],
      [0, 3],
    ],
    gridSquares: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [0, 1],
      [1, 1],
      [0, 2],
      [1, 2],
    ],
    // Nour's L-shaped garden: sides 2 (step across) and 3 (going up) are the missing ones
    garden: [
      [0, 0],
      [10, 0],
      [10, 4],
      [6, 4],
      [6, 8],
      [0, 8],
    ],
    missing: [2, 3],
    rect: { L: 6, W: 4 },
    goat: { L: 12, W: 7 },
  };
  D.sides = sides;
  D.sum = sum;
  D.pitchSides = sides(D.pitch);
  D.bedSides = sides(D.bed);
  D.gridSides = sides(D.grid);
  D.gardenSides = sides(D.garden);
  D.wrongSum = sum(D.gardenSides.filter((_, i) => !D.missing.includes(i)));
  D.rectP = 2 * (D.rect.L + D.rect.W);
  D.rectA = D.rect.L * D.rect.W;
  D.goatHalf = D.goat.L + D.goat.W;
  D.goatP = 2 * D.goatHalf;
  // running totals after each side
  D.running = (s) => s.map((_, i) => sum(s.slice(0, i + 1)));

  const expect = {
    pitch: [sum(D.pitchSides), 160],
    shortcut: [2 * (D.pitchSides[0] + D.pitchSides[1]), 160],
    pitchRunning: [D.running(D.pitchSides).join(), '50,80,130,160'],
    bed: [D.bedSides.join(), '3,4,5'],
    bedP: [sum(D.bedSides), 12],
    grid: [D.gridSides.join(), '4,1,2,2,2,3'],
    gridP: [sum(D.gridSides), 14],
    gridArea: [D.gridSquares.length, 8],
    garden: [D.gardenSides.join(), '10,4,4,4,6,8'],
    gardenP: [sum(D.gardenSides), 36],
    step: [D.gardenSides[0] - D.gardenSides[4], D.gardenSides[2]],
    up: [D.gardenSides[5] - D.gardenSides[1], D.gardenSides[3]],
    wrong: [D.wrongSum, 28],
    rectP: [D.rectP, 20],
    rectA: [D.rectA, 24],
    goatHalf: [D.goatHalf, 19],
    goatP: [D.goatP, 38],
  };
  for (const [k, [got, want]] of Object.entries(expect))
    if (got !== want) throw new Error(`number check failed: ${k} is ${got}, expected ${want}`);
  D.checked = Object.keys(expect);
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
