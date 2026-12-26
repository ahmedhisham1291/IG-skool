// Every number in the Volume of a triangular prism lesson, worked out here and checked against what
// the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  // A prism with a triangle b wide and h high as its cross-section, l long.
  const prism = (b, h, l) => {
    const area = r(0.5 * b * h);
    return { b, h, l, area, volume: r(area * l), box: r(b * h * l) };
  };
  const tent = { ...prism(3, 2, 4), slope: r(Math.hypot(1.5, 2)), each: 3 };
  tent.people = tent.volume / tent.each;
  tent.wrongPeople = tent.box / tent.each;
  const slope = r(0.5 * tent.b * tent.slope * tent.l); // mistake two
  const bar = { mm: 120, ...prism(4, 3, 120 / 10) };
  const trough = prism(20, 15, 40);
  trough.litres = trough.volume / 1000;
  const partA = { ...prism(8, 6, 5), slope: Math.hypot(8, 6) };
  const partB = prism(50, 30, 80);
  partB.litres = partB.volume / 1000;
  const partC = { ...prism(10, 6, 7) };
  partC.half = partC.box / 2;

  if (tent.area !== 3 || tent.volume !== 12 || tent.box !== 24) fail('3 x 4 = 12, box 24');
  if (tent.slope !== 2.5) fail('sloping side 2.5');
  if (tent.people !== 4 || tent.wrongPeople !== 8) fail('4 people, not 8');
  if (slope !== 15) fail('with the sloping side: 15');
  if (bar.l !== 12 || bar.area !== 6 || bar.volume !== 72) fail('6 x 12 = 72');
  if (trough.area !== 150 || trough.volume !== 6000 || trough.litres !== 6) fail('6 litres');
  if (partA.slope !== 10 || partA.area !== 24 || partA.volume !== 120) fail('24 x 5 = 120');
  if (partB.area !== 750 || partB.volume !== 60000 || partB.litres !== 60) fail('60 litres');
  if (partC.box !== 420 || partC.half !== 210 || partC.volume !== partC.half) fail('420 / 2 = 210');
  root.D = { tent, slope, bar, trough, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
