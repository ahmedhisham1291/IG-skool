// Every number in the Missing length from a volume lesson, worked out here and checked against what
// the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  const tri = (b, h) => r(0.5 * b * h);
  const spaced = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const wall = { litres: 9, volume: 9 * 1000, b: 20, h: 15, area: tri(20, 15) };
  wall.l = wall.volume / wall.area;
  const team2 = { b: 10, h: 9, area: tri(10, 9) };
  team2.l = wall.volume / team2.area;
  team2.volume = r(team2.area * team2.l);
  const gift = { volume: 240, l: 8, b: 10 };
  gift.area = gift.volume / gift.l;
  gift.h = gift.area / (gift.b / 2);
  // any prism with a cross-section of 12: drawn as a trapezium 2 and 4 wide, 4 high
  const cross = { a: 2, b: 4, h: 4, area: r(0.5 * (2 + 4) * 4) };
  const plain = { volume: 84, area: 12, l: 84 / 12 };
  const ramp = { volume: 45, l: 6, h: 3 };
  ramp.area = ramp.volume / ramp.l;
  ramp.b = ramp.area / (ramp.h / 2);
  const wrong = { rect: wall.b * wall.h, times: wall.volume * wall.area };
  wrong.l = wall.volume / wrong.rect;
  wrong.km = wrong.times / 100 / 1000;
  const partA = { volume: 132, l: 11, area: 132 / 11 };
  const partB = { volume: 270, b: 9, h: 6, area: tri(9, 6) };
  partB.l = partB.volume / partB.area;
  const partC = { b: 30, l: 60, litres: 18, volume: 18 * 1000 };
  partC.area = partC.volume / partC.l;
  partC.h = partC.area / (partC.b / 2);

  if (wall.area !== 150 || wall.l !== 60) fail('9000 / 150 = 60');
  if (team2.area !== 45 || team2.l !== 200 || team2.volume !== 9000) fail('9000 / 45 = 200');
  if (gift.area !== 30 || gift.h !== 6 || tri(gift.b, gift.h) * gift.l !== 240) fail('h = 6');
  if (cross.area !== plain.area || cross.area !== partA.area || plain.l !== 7) fail('84 / 12 = 7');
  if (ramp.area !== 7.5 || ramp.b !== 5 || tri(ramp.b, ramp.h) * ramp.l !== 45) fail('b = 5');
  if (wrong.rect !== 300 || wrong.l !== 30) fail('9000 / 300 = 30');
  if (wrong.times !== 1350000 || wrong.km !== 13.5) fail('1 350 000 cm = 13.5 km');
  if (partB.area !== 27 || partB.l !== 10) fail('270 / 27 = 10');
  if (partC.area !== 300 || partC.h !== 20) fail('18 000 / 60 = 300, h = 20');
  root.D = { wall, team2, gift, cross, plain, ramp, wrong, partA, partB, partC };
  root.spaced = spaced;
})(typeof window !== 'undefined' ? window : globalThis);
