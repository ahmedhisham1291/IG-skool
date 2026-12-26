// Every number in the lesson Trapezium: easy order, estimates and units, worked out here and checked
// against what the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  // a: the top side, b: the bottom side, h: the height, lean: where the top side starts.
  const trap = (a, b, h, lean = (b - a) / 2) => ({
    a,
    b,
    h,
    lean,
    sum: r(a + b),
    half: r((a + b) / 2),
    halfH: r(h / 2),
    all: r((a + b) * h),
    area: r(((a + b) * h) / 2),
  });
  // One significant figure, by the rule the voice gives.
  const oneSf = (v) => {
    const p = 10 ** Math.floor(Math.log10(v));
    return r(Math.floor(v / p + 0.5) * p);
  };
  const rough = (q) => trap(oneSf(q.a), oneSf(q.b), oneSf(q.h));
  const boat = trap(8, 5, 2);
  const easy = [trap(6, 9, 8), trap(7, 11, 5), trap(3, 4, 5)];
  const sail = trap(2.7, 8.1, 4.3);
  const sailAbout = rough(sail);
  const paper = trap(9, 5, 4); // the height is 40 mm
  const paperWrong = r(0.5 * paper.sum * 40);
  const pot = trap(6.2, 3.9, 8); // the height is 80 mm
  const potAbout = rough(pot);
  const partA = trap(5, 8, 4);
  const partB = trap(3.8, 6.2, 5.1);
  const partBAbout = rough(partB);
  const partC = trap(3, 5, 6); // the short side is 30 mm

  if (
    boat.sum !== 13 ||
    boat.half !== 6.5 ||
    boat.halfH !== 1 ||
    boat.all !== 26 ||
    boat.area !== 13
  )
    fail('the boat: 13 three ways');
  if (r(boat.half * boat.h) !== 13 || r(boat.sum * boat.halfH) !== 13) fail('6.5 x 2 = 13 x 1');
  if (easy.map((q) => q.area).join() !== '60,45,17.5') fail('60, 45, 17.5');
  if (easy[0].sum !== 15 || easy[1].sum !== 18 || easy[2].sum !== 7 || easy[2].all !== 35)
    fail('15, 18, 7 and 35');
  if (
    [sailAbout.a, sailAbout.b, sailAbout.h, sailAbout.sum, sailAbout.area].join() !== '3,8,4,11,22'
  )
    fail('3, 8, 4: about 22');
  if (sail.sum !== 10.8 || sail.half !== 5.4 || sail.area !== 23.22 || sail.all !== 46.44)
    fail('5.4 x 4.3 = 23.22');
  if (paper.sum !== 14 || paperWrong !== 280 || paper.area !== 28) fail('280 and 28');
  if (potAbout.sum !== 10 || potAbout.halfH !== 4 || potAbout.area !== 40) fail('about 40');
  if (pot.sum !== 10.1 || pot.area !== 40.4) fail('10.1 x 4 = 40.4');
  if (partA.sum !== 13 || partA.halfH !== 2 || partA.area !== 26) fail('13 x 2 = 26');
  if (partBAbout.all !== 50 || partBAbout.area !== 25 || partB.half !== 5 || partB.area !== 25.5)
    fail('about 25, then 25.5');
  if (partC.sum !== 8 || partC.half !== 4 || partC.area !== 24) fail('4 x 6 = 24');
  root.D = {
    boat,
    easy,
    sail,
    sailAbout,
    paper,
    paperWrong,
    pot,
    potAbout,
    partA,
    partB,
    partBAbout,
    partC,
  };
})(typeof window !== 'undefined' ? window : globalThis);
