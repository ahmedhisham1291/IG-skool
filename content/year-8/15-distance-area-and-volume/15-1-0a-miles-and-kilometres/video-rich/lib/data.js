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
  const mixed = { km: 100, other: fromMiles(80) };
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
  if (mixed.other.km !== 128 || !(mixed.other.km > mixed.km)) fail('80 miles = 128 km > 100 km');
  if (partA.groups !== 17 || partA.miles !== 85) fail('136 / 8 = 17, 17 x 5 = 85');
  if (partB.miles !== 22 || partB.groups !== 4.4 || partB.km !== 35.2) fail('22 miles = 35.2 km');
  if (partC.other.groups !== 19 || partC.other.km !== 152 || !(partC.other.km > partC.km))
    fail('95 miles = 152 km, further than 150 km');
  if (cafe.km !== 8) fail('5 miles = 8 km');
  root.D = { sign, home, castle, race, wrong, mixed, partA, partB, partC, cafe };
})(typeof window !== 'undefined' ? window : globalThis);
