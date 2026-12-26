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
  const shade = trap(5, 9, 6);
  const garden = trap(4, 10, 8, 0); // one side upright; the sloping side is 10 too
  const wrong = { noHalf: stage.sum * stage.h, product: 0.5 * stage.a * stage.b * stage.h };
  const partA = trap(5, 13, 6, 0); // one side upright, one sloping
  const partB = { base: 15, h: 8, both: 15 * 8, one: (15 * 8) / 2 };
  const partC = { par: { base: 8, h: 5, area: 8 * 5 }, trap: trap(6, 12, 5) };
  partC.diff = partC.trap.area - partC.par.area;

  if (stage.sum !== 20 || stage.slope !== 5 || stage.area !== 40) fail('1/2 x 20 x 4 = 40');
  if (big !== 52 || small !== 28 || !(small < stage.area && stage.area < big)) fail('28, 40, 52');
  if (pair !== 80 || pair !== 2 * stage.area || wrong.noHalf !== pair) fail('two stages: 80');
  if (shade.sum !== 14 || shade.area !== 42) fail('7 x 6 = 42');
  if (garden.sum !== 14 || garden.slope !== 10 || garden.area !== 56) fail('7 x 8 = 56');
  if (wrong.product !== 182 || !(wrong.product > big)) fail('1/2 x 7 x 13 x 4 = 182');
  if (partA.sum !== 18 || partA.slope !== 10 || partA.area !== 54) fail('9 x 6 = 54');
  if (partB.both !== 120 || partB.one !== 60) fail('half of 120 = 60');
  if (partC.par.area !== 40 || partC.trap.sum !== 18 || partC.trap.area !== 45 || partC.diff !== 5)
    fail('45 - 40 = 5');
  root.D = { stage, big, small, pair, shade, garden, wrong, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
