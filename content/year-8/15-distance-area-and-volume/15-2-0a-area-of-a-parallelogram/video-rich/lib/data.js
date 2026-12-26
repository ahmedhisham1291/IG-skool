// Every number in the Area of a parallelogram lesson, worked out here and checked against what the
// voice says. Areas are also measured from the corner points (the shoelace rule), so the drawn
// shape and the formula must agree. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  // Corners of a parallelogram: base b on the ground, height h, the top pushed along by `lean`.
  const corners = (b, h, lean) => [
    [0, 0],
    [b, 0],
    [b + lean, h],
    [lean, h],
  ];
  const shoelace = (p) =>
    r(
      Math.abs(
        p.reduce((a, [x, y], i) => {
          const [u, v] = p[(i + 1) % p.length];
          return a + x * v - u * y;
        }, 0),
      ) / 2,
    );
  const para = (b, h, lean) => {
    const area = r(b * h);
    if (shoelace(corners(b, h, lean)) !== area) fail(`drawn area of ${b} by ${h}`);
    return { b, h, lean, slope: r(Math.hypot(lean, h)), area };
  };
  const court = para(10, 3, 4); // the painted shape
  const pot = { covers: 5, need: court.area / 5, wrong: (court.b * court.slope) / 5 };
  pot.spare = pot.wrong - pot.need;
  const leans = [4, 5, 6, 7].map((k) => para(court.b, court.h, k).area);
  const badge = { mm: 35, ...para(6, 35 / 10, 2) };
  const garden = { area: 65, h: 5, b: 65 / 5 };
  const wrong = { slope: court.b * court.slope, half: (court.b * court.h) / 2 };
  const halves = [
    shoelace([
      [0, 0],
      [10, 0],
      [4, 3],
    ]),
    shoelace([
      [10, 0],
      [14, 3],
      [4, 3],
    ]),
  ];
  const partA = para(14, 6, Math.sqrt(7 * 7 - 6 * 6));
  const partB = { area: 108, h: 9, b: 108 / 9 };
  const partC = { p: para(15, 6, 3), q: para(12, 8, 3) };
  partC.more = partC.q.area - partC.p.area;

  if (court.slope !== 5 || court.area !== 30) fail('10 x 3 = 30, sloping side 5');
  if (pot.need !== 6 || pot.wrong !== 10 || pot.spare !== 4) fail('30 / 5 = 6 pots, not 10');
  if (leans.some((a) => a !== 30)) fail('leaning over keeps 30');
  if (badge.h !== 3.5 || badge.area !== 21) fail('35 mm = 3.5 cm, 6 x 3.5 = 21');
  if (garden.b !== 13 || garden.b * garden.h !== garden.area) fail('65 / 5 = 13');
  if (wrong.slope !== 50 || wrong.half !== 15) fail('the two wrong answers: 50 and 15');
  if (halves[0] !== 15 || halves[1] !== 15) fail('two equal triangles of 15');
  if (partA.slope !== 7 || partA.area !== 84) fail('14 x 6 = 84');
  if (partB.b !== 12 || partB.b * partB.h !== partB.area) fail('108 / 9 = 12');
  if (partC.p.area !== 90 || partC.q.area !== 96 || partC.more !== 6) fail('90, 96: Q by 6');
  root.D = { court, pot, badge, garden, wrong, halves, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
