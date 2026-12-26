// Every number in the Area of a trapezium lesson, worked out here and checked against what the voice
// says. Areas are also measured from the corner points (the shoelace rule), so the drawn shape and
// the formula must agree. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  const shoelace = (p) =>
    r(
      Math.abs(
        p.reduce((s, [x, y], i) => {
          const [u, v] = p[(i + 1) % p.length];
          return s + x * v - u * y;
        }, 0),
      ) / 2,
    );
  // a: the top side, b: the bottom side, h: the height, lean: where the top side starts.
  const trap = (a, b, h, lean = (b - a) / 2) => {
    const area = r((a + b) * h * 0.5);
    const drawn = shoelace([
      [0, 0],
      [b, 0],
      [lean + a, h],
      [lean, h],
    ]);
    if (drawn !== area) fail(`drawn area of ${a}, ${b}, ${h}`);
    return { a, b, h, lean, sum: a + b, slope: r(Math.hypot(b - lean - a, h)), area };
  };
  const stage = trap(7, 13, 4);
  const big = stage.b * stage.h;
  const small = stage.a * stage.h;
  // two stages: the copy turned upside down against the right-hand sloping side
  const pair = shoelace([
    [0, 0],
    [20, 0],
    [23, 4],
    [3, 4],
  ]);
  const roll = { covers: 5, need: stage.area / 5 };
  const shade = trap(6, 9, 8);
  const missing = { a: 8, b: 10, area: 63, half: (8 + 10) / 2 };
  missing.h = missing.area / missing.half;
  const wrong = { noHalf: stage.sum * stage.h, product: 0.5 * stage.a * stage.b * stage.h };
  const partA = trap(5, 13, 6, 0); // one side upright, one sloping
  const partB = { a: 4, b: 7, area: 44, half: (4 + 7) / 2 };
  partB.h = partB.area / partB.half;
  const partC = { ...trap(9, 11, 7), price: 30 };
  partC.cost = partC.area * partC.price;

  if (stage.sum !== 20 || stage.slope !== 5 || stage.area !== 40) fail('1/2 x 20 x 4 = 40');
  if (big !== 52 || small !== 28 || !(small < stage.area && stage.area < big)) fail('28, 40, 52');
  if (pair !== 80 || pair !== 2 * stage.area || wrong.noHalf !== pair) fail('two stages: 80');
  if (roll.need !== 8) fail('40 / 5 = 8 rolls');
  if (shade.sum !== 15 || shade.sum / 2 !== 7.5 || shade.h / 2 !== 4 || shade.area !== 60)
    fail('15 x 4 = 60');
  if (missing.half !== 9 || missing.h !== 7) fail('63 / 9 = 7');
  if (wrong.product !== 182 || !(wrong.product > big)) fail('1/2 x 7 x 13 x 4 = 182');
  if (partA.sum !== 18 || partA.slope !== 10 || partA.area !== 54) fail('9 x 6 = 54');
  if (partB.half !== 5.5 || partB.h !== 8) fail('44 / 5.5 = 8');
  if (partC.sum !== 20 || partC.area !== 70 || partC.cost !== 2100) fail('70 x 30 = 2100');
  root.D = { stage, big, small, pair, roll, shade, missing, wrong, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
