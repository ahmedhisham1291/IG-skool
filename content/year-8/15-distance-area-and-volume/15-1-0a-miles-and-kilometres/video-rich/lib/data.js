// Every number in the Miles and kilometres lesson, worked out here from "5 miles is about 8 km"
// and checked against what the voice says. The page stops if any result differs. Runs in the
// browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const r = (v) => Math.round(v * 1e6) / 1e6; // clears floating-point dust only
  // Miles to kilometres: groups of 5 miles, each 8 km. Kilometres to miles: groups of 8 km.
  const fromMiles = (miles) => ({ miles, groups: r(miles / 5), km: r((miles / 5) * 8) });
  const fromKm = (km) => ({ km, groups: r(km / 8), miles: r((km / 8) * 5) });
  const sign = fromMiles(65); // Seaview
  const home = fromKm(120);
  const castle = fromMiles(12);
  const race = { km: 90, other: fromMiles(60) };
  const wrong = { km: r((65 * 5) / 8), said: 41 };
  // A length as groups and a mixed number: whole groups, then the part group in fifths.
  const fifths = (miles) => {
    const whole = Math.floor(miles / 5),
      n = miles % 5; // n fifths of a group
    const km5 = n * 8; // n/5 of 8 km, in fifths of a km
    return { whole, n, km: whole * 8, plus: Math.floor(km5 / 5), over: km5 % 5 };
  };
  const partA = fromKm(136);
  const partB = { start: 410, end: 432, ...fromMiles(432 - 410) };
  const partC = { km: 150, other: fromMiles(95) };
  const cafe = fromMiles(5);

  if (sign.groups !== 13 || sign.km !== 104) fail('65 / 5 = 13, 13 x 8 = 104');
  if (home.groups !== 15 || home.miles !== 75) fail('120 / 8 = 15, 15 x 5 = 75');
  if (castle.groups !== 2.4 || castle.km !== 19.2) fail('12 / 5 = 2.4, 2.4 x 8 = 19.2');
  if (race.other.groups !== 12 || race.other.km !== 96 || !(race.other.km > race.km))
    fail('60 miles = 96 km, further than 90 km');
  if (Math.round(wrong.km) !== wrong.said || !(wrong.km < sign.miles)) fail('65 x 5/8 is about 41');
  const cm = fifths(12),
    bm = fifths(22);
  if ([cm.whole, cm.n, cm.km, cm.plus, cm.over].join() !== '2,2,16,3,1' || cm.km + cm.plus !== 19)
    fail('12 miles: 2 2/5 groups, 16 + 3 1/5 = 19 1/5 km');
  if ([bm.whole, bm.n, bm.km, bm.plus, bm.over].join() !== '4,2,32,3,1' || bm.km + bm.plus !== 35)
    fail('22 miles: 4 2/5 groups, 32 + 3 1/5 = 35 1/5 km');
  if (90 % 8 === 0 || 60 % 5 !== 0 || 95 % 5 !== 0) fail('60 and 95 divide by 5, 90 not by 8');
  if (partA.groups !== 17 || partA.miles !== 85) fail('136 / 8 = 17, 17 x 5 = 85');
  if (partB.miles !== 22 || partB.groups !== 4.4 || partB.km !== 35.2) fail('22 miles = 35.2 km');
  if (partC.other.groups !== 19 || partC.other.km !== 152 || !(partC.other.km > partC.km))
    fail('95 miles = 152 km, further than 150 km');
  if (cafe.km !== 8) fail('5 miles = 8 km');
  root.D = { sign, home, castle, race, wrong, cm, bm, partA, partB, partC, cafe };
})(typeof window !== 'undefined' ? window : globalThis);
